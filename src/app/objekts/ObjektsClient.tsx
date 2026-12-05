"use client";

import { useState, useEffect, useMemo, useRef, useDeferredValue, useCallback, startTransition } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import ThemeImage from "@/components/theme-image";
import {
  Search,
  SearchX,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { GroupedObjekt, Objekt } from "@/types/objekt";
import { membersList, getMemberColor, getReadableMemberColor, getMemberImageUrl } from "@/lib/members";
import {
  ALL_OBJEKTS_JSON_URL,
  ObjektSortOption,
  sortObjekts,
  groupObjektVariants,
  getObjektSeasons,
  getObjektClasses,
  DEFAULT_SEASONS,
  DEFAULT_CLASSES,
} from "@/lib/objekts";
import ObjektCard from "@/components/objekt-card";
import ObjektModal from "@/components/objekt-modal";
import CustomDropdown, { DropdownOption } from "@/components/custom-dropdown";
import SeasonDropdown from "@/components/season-dropdown";
import Breadcrumb from "@/components/breadcrumb";
import TriplesLogo from "@/components/triples-logo";
import { useSafeReducedMotion } from "@/lib/a11y";
import { useIsDarkMode } from "@/lib/theme";

type SortOption = ObjektSortOption;

const SORT_OPTIONS: DropdownOption<SortOption>[] = [
  { value: "newest", label: "Latest Drop", subLabel: "recent release → S1..S24" },
  { value: "collectionNoAsc", label: "Collection Code", subLabel: "100Z → 101A → 999" },
  { value: "collectionNoDesc", label: "Code (Descending)", subLabel: "999 → 101A → 100Z" },
  { value: "oldest", label: "Oldest Drop", subLabel: "earliest release → S1..S24" },
  { value: "memberAsc", label: "Member (S1 → S24)", subLabel: "chronological reveal" },
  { value: "memberDesc", label: "Member (S24 → S1)", subLabel: "reverse reveal" },
];

const ITEMS_PER_PAGE = 30; // Divisible by 3 (mobile 10 rows) and 5 (desktop 6 rows) - zero empty slots

interface ObjektsClientProps {
  initialObjekts?: Objekt[];
  initialGroups?: GroupedObjekt[];
  initialTotalCount?: number;
  initialUniqueCount?: number;
  initialSeasons?: string[];
  initialClasses?: string[];
}

export default function ObjektsClient({
  initialObjekts = [],
  initialGroups = [],
  initialTotalCount = 0,
  initialUniqueCount = 0,
  initialSeasons = DEFAULT_SEASONS,
  initialClasses = DEFAULT_CLASSES,
}: ObjektsClientProps) {
  const searchParams = useSearchParams();
  const shouldReduceMotion = useSafeReducedMotion();
  const isDark = useIsDarkMode();
  const [fullObjekts, setFullObjekts] = useState<Objekt[] | null>(null);
  const [loadingFull, setLoadingFull] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Avatar strip horizontal drag state
  const avatarTrackRef = useRef<HTMLDivElement>(null);

  const availableSeasons = useMemo(() => {
    const base = fullObjekts && fullObjekts.length > 0 ? getObjektSeasons(fullObjekts) : initialSeasons;
    return ["All", ...base];
  }, [fullObjekts, initialSeasons]);

  const availableClasses = useMemo(() => {
    const base = fullObjekts && fullObjekts.length > 0 ? getObjektClasses(fullObjekts) : initialClasses;
    return ["All", ...base];
  }, [fullObjekts, initialClasses]);

  const classOptions: DropdownOption[] = useMemo(() => {
    return [
      { value: "All", label: "all", subLabel: "all rarity tiers" },
      ...availableClasses
        .filter((c) => c !== "All")
        .map((c) => ({
          value: c,
          label: c.toLowerCase(),
          subLabel: `${c} Class edition`,
        })),
    ];
  }, [availableClasses]);

  const typeOptions: DropdownOption[] = [
    { value: "All", label: "all", subLabel: "digital & physical" },
    { value: "online", label: "online", subLabel: "COSMO digital cards" },
    { value: "offline", label: "offline", subLabel: "event physical cards" },
  ];

  // Filters State (initialized with search params if present)
  const [selectedSeason, setSelectedSeason] = useState(searchParams?.get("season") || "All");
  const [selectedMember, setSelectedMember] = useState(searchParams?.get("member") || "All");
  const [selectedClass, setSelectedClass] = useState(searchParams?.get("class") || "All");
  const [selectedOnOffline, setSelectedOnOffline] = useState(searchParams?.get("format") || "All");
  const [searchQuery, setSearchQuery] = useState(searchParams?.get("q") || "");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [sortBy, setSortBy] = useState<SortOption>(
    (searchParams?.get("sort") as SortOption) || "newest"
  );
  const [groupVariants, setGroupVariants] = useState(
    searchParams?.get("group") !== "false"
  );

  // Pagination & Modal State
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedModalEntry, setSelectedModalEntry] = useState<{
    objekt: Objekt;
    variants?: Objekt[];
  } | null>(null);

  const effectiveGrouping = groupVariants && selectedOnOffline === "All";

  const isDefaultView =
    selectedSeason === "All" &&
    selectedMember === "All" &&
    selectedClass === "All" &&
    selectedOnOffline === "All" &&
    deferredSearchQuery.trim() === "" &&
    sortBy === "newest" &&
    groupVariants === true &&
    currentPage === 1;

  const usingInitialPreview =
    fullObjekts === null &&
    isDefaultView &&
    (initialGroups.length > 0 || initialObjekts.length > 0);
  const loading = !usingInitialPreview && fullObjekts === null && loadingFull;

  // Fetch complete Objekts JSON index in background for filtering, searching, and pagination
  useEffect(() => {
    let isMounted = true;
    const loadObjekts = async () => {
      try {
        setLoadingFull(true);

        // 1. Try Cache API first (handles 11.8MB without 5MB sessionStorage quota error)
        if (typeof window !== "undefined" && "caches" in window) {
          try {
            const cache = await caches.open("triples_objekts_v1");
            const cachedRes = await cache.match(ALL_OBJEKTS_JSON_URL);
            if (cachedRes) {
              const cachedData: Objekt[] = await cachedRes.json();
              if (isMounted && cachedData.length > 0) {
                startTransition(() => {
                  setFullObjekts(cachedData);
                  setLoadingFull(false);
                });
                return;
              }
            }
          } catch {
            // Cache API disabled or restricted
          }
        }

        // 2. Fetch from Hugging Face dataset
        const res = await fetch(ALL_OBJEKTS_JSON_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch Objekts`);

        // Clone and store in Cache API for instant subsequent page visits
        if (typeof window !== "undefined" && "caches" in window) {
          try {
            const cache = await caches.open("triples_objekts_v1");
            await cache.put(ALL_OBJEKTS_JSON_URL, res.clone());
          } catch {
            // Ignore cache put failure
          }
        }

        const data: Objekt[] = await res.json();

        if (isMounted) {
          startTransition(() => {
            setFullObjekts(data);
            setLoadingFull(false);
          });
        }
      } catch (err: unknown) {
        if (isMounted) {
          if (initialObjekts.length === 0) {
            setError(err instanceof Error ? err.message : "Failed to load Objekts dataset");
          }
          setLoadingFull(false);
        }
      }
    };

    loadObjekts();
    return () => {
      isMounted = false;
    };
  }, [initialObjekts.length]);

  // Reset page to 1 when filters change
  const filterKey = `${selectedSeason}|${selectedMember}|${selectedClass}|${selectedOnOffline}|${deferredSearchQuery}|${sortBy}|${groupVariants}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setCurrentPage(1);
  }

  // Pre-compute default "newest" sorted & grouped datasets once when fullObjekts arrives
  // so modal toggles, pagination, and clearing filters avoid re-sorting 11,700+ items
  const defaultNewestSorted = useMemo(() => {
    if (!fullObjekts) return null;
    return sortObjekts(fullObjekts, "newest");
  }, [fullObjekts]);

  const defaultNewestGroups = useMemo(() => {
    if (!defaultNewestSorted) return null;
    return groupObjektVariants(defaultNewestSorted);
  }, [defaultNewestSorted]);

  const isDefaultFilterAndSort =
    selectedSeason === "All" &&
    selectedMember === "All" &&
    selectedClass === "All" &&
    selectedOnOffline === "All" &&
    deferredSearchQuery.trim() === "" &&
    sortBy === "newest";

  // Client-side filtering & sorting
  const filteredRawObjekts = useMemo(() => {
    if (!fullObjekts) {
      return usingInitialPreview ? initialObjekts : [];
    }

    if (isDefaultFilterAndSort && defaultNewestSorted) {
      return defaultNewestSorted;
    }

    const query = deferredSearchQuery.toLowerCase().trim();

    const filtered = fullObjekts.filter((item) => {
      if (selectedSeason !== "All" && item.season !== selectedSeason) {
        return false;
      }

      if (
        selectedMember !== "All" &&
        item.member.toLowerCase() !== selectedMember.toLowerCase()
      ) {
        return false;
      }

      if (selectedClass !== "All" && item.class !== selectedClass) {
        return false;
      }

      if (selectedOnOffline !== "All") {
        const isOnline = selectedOnOffline === "online";
        if (isOnline && item.onOffline !== "online") return false;
        if (!isOnline && item.onOffline !== "offline") return false;
      }

      if (query) {
        const matchNo = item.collectionNo?.toLowerCase().includes(query);
        const matchSlug = item.slug?.toLowerCase().includes(query);
        const matchMember = item.member?.toLowerCase().includes(query);
        const matchDesc = item.description?.toLowerCase().includes(query);
        const matchCode = item.shortCode?.toLowerCase().includes(query);

        if (!matchNo && !matchSlug && !matchMember && !matchDesc && !matchCode) {
          return false;
        }
      }

      return true;
    });

    return sortObjekts(filtered, sortBy);
  }, [
    fullObjekts,
    usingInitialPreview,
    initialObjekts,
    isDefaultFilterAndSort,
    defaultNewestSorted,
    selectedSeason,
    selectedMember,
    selectedClass,
    selectedOnOffline,
    deferredSearchQuery,
    sortBy,
  ]);

  const groupedEntries = useMemo<GroupedObjekt[]>(() => {
    if (!fullObjekts && usingInitialPreview) {
      if (initialGroups.length > 0) return initialGroups;
      return initialObjekts.map((o) => ({ primary: o, variants: [o] }));
    }
    if (effectiveGrouping) {
      if (isDefaultFilterAndSort && defaultNewestGroups) {
        return defaultNewestGroups;
      }
      return groupObjektVariants(filteredRawObjekts);
    }
    return filteredRawObjekts.map((o) => ({ primary: o, variants: [o] }));
  }, [
    fullObjekts,
    usingInitialPreview,
    initialGroups,
    initialObjekts,
    effectiveGrouping,
    isDefaultFilterAndSort,
    defaultNewestGroups,
    filteredRawObjekts,
  ]);

  const handleSelectObjekt = useCallback((selectedObj: Objekt, variants?: Objekt[]) => {
    setSelectedModalEntry({ objekt: selectedObj, variants });
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedModalEntry(null);
  }, []);

  const handleSelectModalVariant = useCallback((variant: Objekt) => {
    setSelectedModalEntry((prev) => (prev ? { ...prev, objekt: variant } : null));
  }, []);

  // Pagination calculation
  const rawTotalCount =
    fullObjekts === null && usingInitialPreview && initialTotalCount > 0
      ? initialTotalCount
      : filteredRawObjekts.length;
  const displayCount =
    fullObjekts === null && usingInitialPreview && effectiveGrouping && initialUniqueCount > 0
      ? initialUniqueCount
      : groupedEntries.length;
  const mergedDuplicateCount = Math.max(0, rawTotalCount - displayCount);

  const totalPages = Math.ceil(displayCount / ITEMS_PER_PAGE) || 1;
  const paginatedEntries = useMemo(() => {
    if (usingInitialPreview && !fullObjekts) {
      return groupedEntries;
    }
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return groupedEntries.slice(start, start + ITEMS_PER_PAGE);
  }, [usingInitialPreview, fullObjekts, groupedEntries, currentPage]);

  const resetFilters = () => {
    setSelectedSeason("All");
    setSelectedMember("All");
    setSelectedClass("All");
    setSelectedOnOffline("All");
    setSearchQuery("");
    setSortBy("newest");
    setGroupVariants(true);
    setCurrentPage(1);
  };

  const hasActiveFilters =
    selectedSeason !== "All" ||
    selectedMember !== "All" ||
    selectedClass !== "All" ||
    selectedOnOffline !== "All" ||
    searchQuery.trim() !== "" ||
    sortBy !== "newest" ||
    !groupVariants;

  const activeFilterCount = [
    selectedSeason !== "All",
    selectedMember !== "All",
    selectedClass !== "All",
    selectedOnOffline !== "All",
    searchQuery.trim() !== "",
    sortBy !== "newest",
    !groupVariants,
  ].filter(Boolean).length;

  return (
    <div className="bg-[#FCFCFE] dark:bg-[#0B0A14] text-[#181624] dark:text-[#F6F5FA] pt-20 sm:pt-24 lg:pt-28 pb-24 sm:pb-32 min-h-screen selection:bg-[#635BFF]/20 dark:selection:bg-[#A89BFF]/30 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: "Objekts Vault" }]} />

        {/* ── 1. Page Header (Editorial High-Fashion Masthead) ── */}
        <div className="mb-8 md:mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-display font-black tracking-tight text-[#181624] dark:text-[#F6F5FA] leading-[1.05] sm:whitespace-nowrap">
                <span>Objekts</span>{" "}
                <span className="font-accent text-4xl xs:text-5xl sm:text-6xl md:text-7xl xl:text-8xl font-normal text-[#635BFF] dark:text-[#A89BFF] inline-block px-1">
                  Vault
                </span>
              </h1>
              <p className="text-base sm:text-lg text-[#66627A] dark:text-[#A39EB8] mt-2 max-w-2xl leading-relaxed pt-1">
                Official physical and digital photocard archive from COSMO : the Gate. High-resolution front and back scans across all seasons, classes, and 24 members.
              </p>
            </div>

            {/* Dynamic Status Counter Pill */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5F3FA] dark:bg-white/5 border border-[#181624]/10 dark:border-white/10 text-xs font-mono text-[#66627A] dark:text-[#A39EB8] w-fit shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#635BFF] dark:bg-[#A89BFF] shrink-0" aria-hidden="true" />
              <span className="font-bold text-[#181624] dark:text-[#F6F5FA]">
                {loading ? "..." : `${displayCount.toLocaleString("en-US")} Objekts`}
              </span>
              {!loading && mergedDuplicateCount > 0 && (
                <span className="text-zinc-500 dark:text-zinc-400 hidden sm:inline">
                  ({rawTotalCount.toLocaleString("en-US")} editions)
                </span>
              )}
              <span className="text-zinc-400 dark:text-zinc-500">&bull;</span>
              <span>{availableSeasons.length - 1} Seasons</span>
            </div>
          </div>
        </div>

        {/* ── 2. Member Story Avatar Strip (Official MODHAUS Colors) ── */}
        <div className="mb-6 py-2 px-1 overflow-x-auto no-scrollbar" ref={avatarTrackRef}>
          <div className="flex items-center gap-3 sm:gap-3.5">
            {/* OT24 / ALL Bubble */}
            <button
              type="button"
              onClick={() => setSelectedMember("All")}
              aria-label="Show all 24 members"
              title="All Members (OT24)"
              className="flex flex-col items-center gap-1.5 shrink-0 group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0A14]"
            >
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full p-0.5 transition-[transform,opacity,box-shadow] duration-200 ${
                  selectedMember === "All"
                    ? "ring-2 ring-[#635BFF] dark:ring-[#A89BFF] scale-105"
                    : "opacity-80 hover:opacity-100"
                }`}
              >
                <div className="relative w-full h-full rounded-full overflow-hidden bg-black border border-zinc-200/80 dark:border-white/15 shadow-sm">
                  <Image
                    src="/icons/triples-logo-latest.png"
                    alt="tripleS OT24"
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
              </div>
              <span
                className={`text-[0.625rem] sm:text-[0.6875rem] font-mono tracking-tight transition-colors ${
                  selectedMember === "All"
                    ? "text-zinc-950 dark:text-white font-bold"
                    : "text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-800 dark:group-hover:text-zinc-200"
                }`}
              >
                ALL
              </span>
            </button>

            {/* 24 Member Bubbles with Official MODHAUS Identity Colors */}
            {membersList.map((m) => {
              const isSelected = selectedMember.toLowerCase() === m.name.toLowerCase();
              const mColor = getMemberColor(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMember(isSelected ? "All" : m.name)}
                  className="flex flex-col items-center gap-1.5 shrink-0 group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0A14]"
                  title={`${m.name} (S${m.id})`}
                >
                  <div
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-full p-0.5 transition-[transform,opacity] duration-200 ${
                      isSelected ? "scale-105" : "opacity-80 hover:opacity-100"
                    }`}
                    style={{
                      border: isSelected ? `2px solid ${mColor}` : "2px solid transparent",
                      boxShadow: isSelected ? `0 0 14px ${mColor}40` : undefined,
                    }}
                  >
                    <div className="relative w-full h-full rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10">
                      <ThemeImage
                        src={getMemberImageUrl(m, isDark)}
                        alt={`${m.name} (S${m.id}) avatar`}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div
                      className="absolute bottom-0 right-0 px-1 py-0.2 rounded-full text-[0.625rem] font-mono font-bold bg-black/85 border border-white/20 shadow-sm"
                      style={{ color: getReadableMemberColor(mColor, true) }}
                    >
                      S{m.id < 10 ? `0${m.id}` : m.id}
                    </div>
                  </div>
                  <span
                    className={`text-[0.625rem] sm:text-[0.6875rem] font-mono tracking-tight truncate max-w-14 text-center transition-colors ${
                      isSelected
                        ? "text-zinc-950 dark:text-white font-bold"
                        : "text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-800 dark:group-hover:text-zinc-200"
                    }`}
                  >
                    {m.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── 3. Unified Curator Control Bar (Filter Suite) ── */}
        <div className="mb-8 p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-[#141224] border border-[#181624]/10 dark:border-white/10 shadow-sm space-y-3 relative z-20">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {/* Season Dropdown */}
            <SeasonDropdown
              selectedSeason={selectedSeason}
              seasons={availableSeasons}
              onSelectSeason={(s) => setSelectedSeason(s)}
              className="w-full sm:w-auto flex-1 min-w-35"
            />

            {/* Class Filter */}
            <CustomDropdown
              label="Class"
              value={selectedClass}
              options={classOptions}
              onChange={(c) => setSelectedClass(c)}
              className="w-[calc(50%-0.375rem)] sm:w-auto flex-1 min-w-27.5"
            />

            {/* Format Filter */}
            <CustomDropdown
              label="Format"
              value={selectedOnOffline}
              options={typeOptions}
              onChange={(t) => setSelectedOnOffline(t)}
              className="w-[calc(50%-0.375rem)] sm:w-auto flex-1 min-w-27.5"
            />

            {/* Sort Dropdown */}
            <CustomDropdown<SortOption>
              label="Sort"
              value={sortBy}
              options={SORT_OPTIONS}
              onChange={(s) => setSortBy(s)}
              className="w-full sm:w-auto flex-1 min-w-35"
            />

            {/* Search Input */}
            <div className="relative w-full sm:flex-1 min-w-45">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
              <input
                type="text"
                placeholder="Search collection No. / member..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2 rounded-xl bg-[#F5F3FA] dark:bg-[#0B0A14] border border-[#181624]/10 dark:border-white/10 text-xs sm:text-sm text-[#181624] dark:text-[#F6F5FA] placeholder-[#66627A]/70 dark:placeholder-[#A39EB8]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF] transition-[box-shadow,color,background-color,border-color] font-sans"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-w-6 min-h-6 inline-flex items-center justify-center rounded-md text-xs font-mono text-zinc-400 hover:text-black dark:hover:text-white"
                  aria-label="Clear search input"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Deduplicate A/Z Toggle & Active Filter Chips */}
          <div className="pt-2.5 border-t border-zinc-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={effectiveGrouping}
                aria-disabled={selectedOnOffline !== "All" || undefined}
                onClick={() => {
                  if (selectedOnOffline !== "All") return;
                  setGroupVariants((prev) => !prev);
                }}
                className={`inline-flex items-center gap-2 min-h-8 pl-2 pr-2.5 py-1 rounded-full border transition-[background-color,border-color,color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] ${
                  selectedOnOffline !== "All"
                    ? "opacity-55 cursor-not-allowed bg-[#F5F3FA] dark:bg-white/3 border-[#181624]/10 dark:border-white/10 text-[#66627A] dark:text-[#A39EB8]"
                    : "cursor-pointer active:scale-[0.98] motion-reduce:active:scale-100 bg-[#F5F3FA] dark:bg-white/4 border-[#181624]/12 dark:border-white/12 text-[#181624] dark:text-[#F6F5FA] hover:border-[#635BFF]/40 dark:hover:border-[#A89BFF]/40"
                }`}
                title="Group matching Offline (A) and Online (Z) photocards into one card"
              >
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors duration-200 ${
                    effectiveGrouping
                      ? "bg-[#635BFF] dark:bg-[#A89BFF]"
                      : "bg-zinc-300 dark:bg-zinc-700"
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 rounded-full shadow-xs transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      effectiveGrouping
                        ? "translate-x-3.5 bg-white dark:bg-[#0B0A14]"
                        : "translate-x-0.5 bg-white dark:bg-zinc-200"
                    }`}
                  />
                </span>

                <span className="font-semibold tracking-tight whitespace-nowrap">
                  Group A·Z
                </span>

                <span
                  aria-hidden="true"
                  className="h-3 w-px bg-zinc-200 dark:bg-white/12 shrink-0"
                />

                <span className="text-[0.6875rem] tabular-nums whitespace-nowrap text-zinc-500 dark:text-zinc-400">
                  {selectedOnOffline !== "All"
                    ? `${selectedOnOffline} only`
                    : effectiveGrouping
                    ? mergedDuplicateCount > 0
                      ? `${mergedDuplicateCount.toLocaleString("en-US")} pairs`
                      : "Offline + Online"
                    : "Split A & Z"}
                </span>
              </button>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-1.5 ml-auto">
                {selectedMember !== "All" && (
                  <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200">
                    Member: {selectedMember}
                    <button
                      type="button"
                      aria-label={`Remove ${selectedMember} filter`}
                      onClick={() => setSelectedMember("All")}
                      className="min-w-6 min-h-6 inline-flex items-center justify-center rounded hover:text-black dark:hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {selectedSeason !== "All" && (
                  <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200">
                    Season: {selectedSeason}
                    <button
                      type="button"
                      aria-label={`Remove ${selectedSeason} season filter`}
                      onClick={() => setSelectedSeason("All")}
                      className="min-w-6 min-h-6 inline-flex items-center justify-center rounded hover:text-black dark:hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {selectedClass !== "All" && (
                  <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200">
                    Class: {selectedClass}
                    <button
                      type="button"
                      aria-label={`Remove ${selectedClass} class filter`}
                      onClick={() => setSelectedClass("All")}
                      className="min-w-6 min-h-6 inline-flex items-center justify-center rounded hover:text-black dark:hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {selectedOnOffline !== "All" && (
                  <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200">
                    Format: {selectedOnOffline}
                    <button
                      type="button"
                      aria-label={`Remove ${selectedOnOffline} format filter`}
                      onClick={() => setSelectedOnOffline("All")}
                      className="min-w-6 min-h-6 inline-flex items-center justify-center rounded hover:text-black dark:hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {searchQuery.trim() && (
                  <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200">
                    Query: &ldquo;{searchQuery}&rdquo;
                    <button
                      type="button"
                      aria-label="Remove search query filter"
                      onClick={() => setSearchQuery("")}
                      className="min-w-6 min-h-6 inline-flex items-center justify-center rounded hover:text-black dark:hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {sortBy !== "newest" && (
                  <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200">
                    Sort: {SORT_OPTIONS.find((s) => s.value === sortBy)?.label}
                    <button
                      type="button"
                      aria-label="Reset sort order to default"
                      onClick={() => setSortBy("newest")}
                      className="min-w-6 min-h-6 inline-flex items-center justify-center rounded hover:text-black dark:hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {!groupVariants && (
                  <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200">
                    Split A &amp; Z
                    <button
                      type="button"
                      aria-label="Re-enable Group A·Z"
                      onClick={() => setGroupVariants(true)}
                      className="min-w-6 min-h-6 inline-flex items-center justify-center rounded hover:text-black dark:hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                )}

                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-zinc-500 hover:text-black dark:hover:text-white underline underline-offset-2 ml-1"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset ({activeFilterCount})</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── 4. Main Objekts Grid (3-cols Mobile, 5-cols Desktop) ── */}
        {loading ? (
          /* Loading Skeletons with official tripleS logo */
          <div>
            <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3.5 md:gap-4">
              {Array.from({ length: 15 }).map((_, i) => (
                <div
                  key={i}
                  className="group relative aspect-[1/1.55] rounded-xl sm:rounded-2xl md:rounded-3xl bg-[#F5F3FA] dark:bg-[#141224] border border-[#181624]/8 dark:border-white/5 overflow-hidden flex flex-col items-center justify-center p-3 sm:p-4 select-none shadow-sm"
                >
                  {/* Subtle top hairline rim bevel highlight */}
                  <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-black/5 dark:via-white/10 to-transparent pointer-events-none" />

                  {/* Soft radial glow */}
                  <div className="absolute inset-0 bg-linear-to-b from-white/40 dark:from-white/2 to-transparent pointer-events-none" />

                  {/* Official tripleS ribbon logo with gentle breathing pulse */}
                  <div className="relative text-zinc-300 dark:text-zinc-800 animate-pulse">
                    <TriplesLogo
                      width={44}
                      height={44}
                      strokeWidth={170}
                      strokeColor="currentColor"
                      className="w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11"
                    />
                  </div>

                  {/* Subtle bottom placeholder metadata notches */}
                  <div className="absolute bottom-2.5 sm:bottom-3.5 inset-x-3 sm:inset-x-4 flex items-center justify-between opacity-30 dark:opacity-20 pointer-events-none">
                    <div className="h-1 sm:h-1.5 w-6 sm:w-8 rounded-full bg-zinc-400 dark:bg-zinc-600" />
                    <div className="h-1 sm:h-1.5 w-4 sm:w-5 rounded-full bg-zinc-400 dark:bg-zinc-600" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex items-center justify-center gap-2 text-xs font-mono text-[#66627A] dark:text-[#A39EB8]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#635BFF] dark:bg-[#A89BFF] animate-ping" />
              <span>Indexing 11,400+ digital photocards...</span>
            </div>
          </div>
        ) : error ? (
          /* Error State */
          <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#141224] border border-[#181624]/10 dark:border-white/10">
            <p className="font-mono text-sm text-rose-500 mb-4">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-full bg-[#635BFF] text-white hover:bg-[#5249F5] dark:bg-[#A89BFF] dark:text-[#0B0A14] dark:hover:bg-[#B8ADFF] text-xs font-sans font-semibold"
            >
              Retry
            </button>
          </div>
        ) : groupedEntries.length === 0 ? (
          /* Empty State */
          <div className="p-16 text-center rounded-3xl bg-white dark:bg-[#141224] border border-[#181624]/10 dark:border-white/10 shadow-sm">
            <SearchX className="h-8 w-8 text-[#66627A] mx-auto mb-3 opacity-60" />
            <h3 className="text-lg font-bold font-display text-[#181624] dark:text-[#F6F5FA]">
              No Objekts Found
            </h3>
            <p className="text-xs font-mono text-[#66627A] dark:text-[#A39EB8] mt-1 max-w-md mx-auto">
              No photocards match the selected criteria. Try adjusting season, member, or search terms.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 btn-magnetic inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#635BFF] text-white hover:bg-[#5249F5] dark:bg-[#A89BFF] dark:text-[#0B0A14] dark:hover:bg-[#B8ADFF] text-xs font-sans font-semibold"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          /* Loaded Photocard Grid (Preserved Cards Intact) */
          <div>
            <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3.5 md:gap-4">
              {paginatedEntries.map((entry, idx) => (
                <div
                  key={entry.primary.id || `${entry.primary.slug}-${idx}`}
                  style={
                    idx >= 5
                      ? {
                          contentVisibility: "auto",
                          containIntrinsicSize: "auto 300px",
                        }
                      : undefined
                  }
                >
                  <ObjektCard
                    objekt={entry.primary}
                    variants={entry.variants}
                    onSelect={handleSelectObjekt}
                    priority={idx < 5}
                  />
                </div>
              ))}
            </div>

            {/* ── 5. Pagination Bar ── */}
            {totalPages > 1 && (
              <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-zinc-200/80 dark:border-white/10">
                <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  Page <span className="font-bold text-zinc-950 dark:text-white">{currentPage}</span> of{" "}
                  <span className="font-bold text-zinc-950 dark:text-white">{totalPages}</span> ({displayCount.toLocaleString("en-US")} total items)
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({
                        top: 200,
                        behavior: shouldReduceMotion ? "auto" : "smooth",
                      });
                    }}
                    disabled={currentPage === 1}
                    className="flex items-center gap-1 px-4 py-2 rounded-full bg-white dark:bg-[#141224] border border-[#181624]/10 dark:border-white/10 text-xs font-sans font-medium text-[#181624] dark:text-[#F6F5FA] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#635BFF]/40 dark:hover:border-[#A89BFF]/40 transition-colors shadow-sm"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Previous</span>
                  </button>

                  <div className="flex items-center gap-1 font-mono text-xs px-2 text-zinc-500 dark:text-zinc-400">
                    <span>{currentPage}</span>
                    <span>/</span>
                    <span>{totalPages}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({
                        top: 200,
                        behavior: shouldReduceMotion ? "auto" : "smooth",
                      });
                    }}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-1 px-4 py-2 rounded-full bg-white dark:bg-[#141224] border border-[#181624]/10 dark:border-white/10 text-xs font-sans font-medium text-[#181624] dark:text-[#F6F5FA] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#635BFF]/40 dark:hover:border-[#A89BFF]/40 transition-colors shadow-sm"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── 6. High-Res Flip Modal Preview ── */}
      <ObjektModal
        objekt={selectedModalEntry?.objekt ?? null}
        variants={selectedModalEntry?.variants}
        onSelectVariant={handleSelectModalVariant}
        onClose={handleCloseModal}
      />
    </div>
  );
}
