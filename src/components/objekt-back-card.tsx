import Image from "next/image";

interface ObjektBackCardProps {
  member: string;
  objektClass?: string;
  season?: string;
  backgroundColor?: string;
  compact?: boolean;
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 165;
}

function splitSeason(season: string): { label: string; num: string } {
  const match = season.trim().match(/^([A-Za-z]+)(\d+)?$/);
  if (!match) return { label: season, num: "" };
  return { label: match[1] || season, num: match[2] || "" };
}

export default function ObjektBackCard({
  member,
  objektClass = "First",
  season = "Divine02",
  backgroundColor = "#776968",
  compact = false,
}: ObjektBackCardProps) {
  const panelColor = /^#[0-9A-Fa-f]{6}$/.test(backgroundColor.trim())
    ? backgroundColor.trim()
    : "#776968";
  const lightPanel = isLightHex(panelColor);
  const strokeColor = lightPanel ? "rgba(9, 9, 11, 0.9)" : "#E4DFDE";
  const { label: seasonLabel, num: seasonNum } = splitSeason(season);

  return (
    <div className="w-full h-full bg-white py-[5.5%] pr-[9.2%] pl-0 select-none overflow-hidden">
      <div
        style={{ backgroundColor: panelColor }}
        className={`w-full h-full rounded-r-[14px] flex overflow-hidden ${
          lightPanel ? "text-zinc-950/90" : "text-[#E4DFDE]"
        }`}
      >
        {/* Left Main Column */}
        <div className="flex-1 pl-[6.5%] pr-[4%] py-[5%] flex flex-col justify-between min-w-0 text-left">
          <Image
            src="/icons/triples-logo-latest.png"
            alt="tripleS logo"
            width={52}
            height={52}
            unoptimized
            className={`${
              compact ? "w-8 h-8 sm:w-9 sm:h-9" : "w-11 h-11 sm:w-13 sm:h-13"
            } -ml-1.5 object-contain pointer-events-none select-none ${
              lightPanel
                ? "invert mix-blend-multiply opacity-85"
                : "mix-blend-screen opacity-85"
            }`}
          />

          <div className="border-t border-current/55 pt-1.5">
            <p
              className={`font-sans uppercase tracking-[0.03em] font-medium opacity-80 leading-none ${
                compact ? "text-[7px] sm:text-[8px]" : "text-[9.5px] sm:text-[11px]"
              }`}
            >
              NAME
            </p>
            <p
              className={`font-display font-bold leading-[1.06] tracking-[-0.02em] truncate mt-1 ${
                compact ? "text-lg sm:text-xl" : "text-[26px] sm:text-[31px]"
              }`}
            >
              {member}
            </p>
          </div>

          <div className="border-t border-current/55 pt-1.5">
            <p
              className={`font-sans uppercase tracking-[0.03em] font-medium opacity-80 leading-none ${
                compact ? "text-[7px] sm:text-[8px]" : "text-[9.5px] sm:text-[11px]"
              }`}
            >
              CLASS
            </p>
            <p
              className={`font-display font-bold leading-[1.06] tracking-[-0.02em] mt-1 ${
                compact ? "text-lg sm:text-xl" : "text-[26px] sm:text-[31px]"
              }`}
            >
              {objektClass || "First"}
            </p>
          </div>

          <div className="border-t border-current/55 pt-1.5">
            <p
              className={`font-sans uppercase tracking-[0.03em] font-medium opacity-80 leading-none ${
                compact ? "text-[7px] sm:text-[8px]" : "text-[9.5px] sm:text-[11px]"
              }`}
            >
              SEASON
            </p>
            <p
              className={`font-display font-bold leading-[1.06] tracking-[-0.02em] mt-1 ${
                compact ? "text-lg sm:text-xl" : "text-[26px] sm:text-[31px]"
              }`}
            >
              {seasonLabel}
              {seasonNum ? (
                <span
                  style={{
                    WebkitTextStrokeWidth: compact ? "0.85px" : "1.1px",
                    WebkitTextStrokeColor: strokeColor,
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {seasonNum}
                </span>
              ) : null}
            </p>
          </div>

          {/* QR / Scan Box Row */}
          <div className="border-y border-current/55 flex items-stretch justify-end my-0.5">
            <div className="w-[43%] aspect-square bg-white" />
          </div>

          <p
            className={`font-sans opacity-80 leading-none whitespace-nowrap ${
              compact ? "text-[6px] sm:text-[7px]" : "text-[8.5px] sm:text-[9.5px]"
            }`}
          >
            ℗&amp;© MODHAUS. All Rights Reserved.
          </p>
        </div>

        {/* Right Vertical Strip */}
        <div
          aria-hidden="true"
          className="w-[13.5%] shrink-0 py-[5%] flex flex-col items-center justify-between select-none"
        >
          <span
            style={{ writingMode: "vertical-rl" }}
            className={`font-display font-bold tracking-tight opacity-90 truncate max-h-[42%] ${
              compact ? "text-[9px] sm:text-[10px]" : "text-[12px] sm:text-[14px]"
            }`}
          >
            {member}
          </span>
          <span
            style={{ writingMode: "vertical-rl" }}
            className={`font-display font-bold tracking-tight opacity-90 ${
              compact ? "text-[9px] sm:text-[10px]" : "text-[12px] sm:text-[14px]"
            }`}
          >
            tripleS
          </span>
        </div>
      </div>
    </div>
  );
}
