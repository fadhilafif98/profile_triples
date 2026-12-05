"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "motion/react"
import { Menu, X, Home, Users, Info, Heart, Disc3, Layers, Boxes } from "lucide-react"
import AnimatedLogo from "./animated-logo"
import { ThemeToggle, ThemePillToggle } from "./theme-toggle"
import WavDoodle from "./wav-doodle"
import { useDialogA11y, useSafeReducedMotion } from "@/lib/a11y"

const NAV_LINKS = [
  { name: "Members", href: "/members", icon: Users },
  { name: "Dimensions", href: "/sub-units", icon: Boxes },
  { name: "Objekts", href: "/objekts", icon: Layers },
  { name: "Albums", href: "/albums", icon: Disc3 },
  { name: "About", href: "/about", icon: Info },
  { name: "Credits", href: "/credits", icon: Heart },
]

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hoveredLink, setHoveredLink] = useState<string | null>(null)
  const pathname = usePathname()
  const drawerRef = useRef<HTMLDialogElement>(null)
  const shouldReduceMotion = useSafeReducedMotion()

  useEffect(() => {
    const handleScroll = () => {
      const isPast = window.scrollY > 30
      setScrolled((prev) => (prev !== isPast ? isPast : prev))
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const toggleMenu = useCallback(() => setIsOpen((prev) => !prev), [])
  const closeMenu = useCallback(() => setIsOpen(false), [])
  const isAtHero = pathname === "/" && !scrolled

  useDialogA11y(isOpen, drawerRef, closeMenu)

  return (
    <>
      {/* ── Main Top Navigation Bar (Full-Width Edge-to-Edge with max-w-7xl Grid Alignment) ── */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-[background-color,border-color,box-shadow] duration-300 ${
          isAtHero
            ? "bg-transparent border-b border-transparent shadow-none backdrop-blur-none"
            : scrolled
            ? "bg-[#FCFCFE]/85 dark:bg-[#0B0A14]/85 border-b border-[#181624]/8 dark:border-white/10 shadow-sm backdrop-blur-xl"
            : "bg-[#FCFCFE]/80 dark:bg-[#0B0A14]/80 border-b border-[#181624]/8 dark:border-white/10 backdrop-blur-xl"
        }`}
      >
        <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-[height] duration-300 ${
          scrolled ? "h-14 sm:h-16" : "h-16 sm:h-20"
        }`}>
          {/* Brand Mark (Left Aligned with Content Grid) */}
          <Link
            href="/"
            aria-label="tripleS - Return to home"
            className={`flex items-center gap-2.5 sm:gap-3 transition-colors group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF] ${
              isAtHero ? "text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]" : "text-[#181624] dark:text-[#F6F5FA]"
            }`}
          >
            <div className={`transition-[width,height,transform] duration-300 group-hover:scale-110 shrink-0 ${
              scrolled ? "w-6 h-6 sm:w-7 sm:h-7" : "w-8 h-8 sm:w-9 sm:h-9"
            }`}>
              <AnimatedLogo
                width="100%"
                height="100%"
                strokeColor="currentColor"
                strokeWidth={180}
                duration={2500}
                loop={false}
              />
            </div>
            <span className={`font-extrabold tracking-tight font-display transition-[font-size] duration-300 ${
              scrolled ? "text-base sm:text-lg" : "text-lg sm:text-2xl"
            }`}>
              tripleS
            </span>
          </Link>

          {/* Desktop Navigation Items with WAV Doodle Hover & Active Indicators */}
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center">
            <ul className="flex items-center gap-6 xl:gap-8" role="list">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href || (link.href !== "/" && pathname?.startsWith(link.href))

                const itemStyle = isAtHero
                  ? isActive
                    ? "text-white font-semibold drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]"
                    : "text-white/85 hover:text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]"
                  : isActive
                  ? "text-[#635BFF] dark:text-[#A89BFF] font-semibold"
                  : "text-[#66627A] dark:text-[#A39EB8] hover:text-[#181624] dark:hover:text-[#F6F5FA]"

                return (
                  <li key={link.name} className="relative">
                    <Link
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      onMouseEnter={() => setHoveredLink(link.href)}
                      onMouseLeave={() => setHoveredLink(null)}
                      className={`relative inline-flex flex-col items-center tracking-normal transition-colors duration-200 py-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF] ${
                        scrolled ? "text-sm font-medium" : "text-[15px] font-medium"
                      } ${itemStyle}`}
                    >
                      <span className="relative z-10">{link.name}</span>

                      {/* ── Active WAV Doodle Indicator (Persistent with smooth layout transition) ── */}
                      {isActive && (
                        <motion.div
                          layoutId="navbar-active-wav"
                          className={`absolute -bottom-2 -inset-x-1 h-2.5 pointer-events-none ${
                            isAtHero
                              ? "text-[#A89BFF] drop-shadow-[0_0_8px_rgba(168,155,255,0.7)]"
                              : "text-[#635BFF] dark:text-[#A89BFF] dark:drop-shadow-[0_0_8px_rgba(168,155,255,0.5)]"
                          }`}
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 380, damping: 30 }
                          }
                        >
                          <WavDoodle animate={false} strokeWidth={2.2} variant={link.href} />
                        </motion.div>
                      )}

                      {/* ── Hover WAV Doodle (Playful stroke draw-in on hover) ── */}
                      <AnimatePresence>
                        {!isActive && hoveredLink === link.href && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: shouldReduceMotion ? 0.01 : 0.16 }}
                            className={`absolute -bottom-2 -inset-x-1 h-2.5 pointer-events-none ${
                              isAtHero
                                ? "text-white/80 drop-shadow-[0_0_6px_rgba(255,255,255,0.6)]"
                                : "text-[#635BFF]/75 dark:text-[#A89BFF]/80"
                            }`}
                          >
                            <WavDoodle animate={true} strokeWidth={2.0} variant={link.href} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Right Actions: Appearance Switcher & CTA / Mobile Trigger */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Theme Toggle */}
            <div className={isAtHero ? "hidden sm:block" : "block"}>
              <ThemeToggle variant={isAtHero ? "hero" : "default"} />
            </div>

            {/* Mobile / Tablet Menu Trigger (< lg) */}
            <button
              type="button"
              onClick={toggleMenu}
              suppressHydrationWarning
              aria-expanded={isOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              className={`lg:hidden p-2 sm:p-2.5 rounded-full transition-[background-color,border-color,color,transform] duration-300 active:scale-95 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF] ${
                isAtHero
                  ? "bg-black/40 border border-white/20 text-white backdrop-blur-md"
                  : "bg-[#F5F3FA] dark:bg-[#141224] border border-[#181624]/8 dark:border-white/10 text-[#181624] dark:text-[#F6F5FA]"
              }`}
            >
              {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* ── 3. Mobile Navigation Drawer ── */}
      <AnimatePresence>
        {isOpen && (
          <dialog
            ref={drawerRef}
            id="mobile-nav-drawer"
            closedby="any"
            aria-label="Mobile Navigation Menu"
            className="open:my-0 open:mr-0 open:ml-auto open:p-0 open:max-w-none open:max-h-none open:bg-transparent open:border-0 open:flex open:flex-col fixed inset-y-0 right-0 left-auto h-dvh w-80 max-w-[85vw] open:overscroll-contain backdrop:bg-black/60 backdrop:backdrop-blur-sm backdrop:overflow-hidden backdrop:overscroll-contain lg:hidden focus:outline-none"
          >
            <motion.nav
              aria-label="Mobile Navigation"
              initial={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
              animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.01 }
                  : { type: "spring", damping: 24, stiffness: 140 }
              }
              className="h-full w-full bg-[#FCFCFE]/95 dark:bg-[#0B0A14]/95 border-l border-[#181624]/8 dark:border-white/10 shadow-2xl backdrop-blur-2xl"
            >
              <div
                data-lenis-prevent
                className="flex flex-col h-full py-8 px-6 justify-between overflow-y-auto overscroll-contain"
              >
                <div>
                  <div className="flex items-center justify-between mb-8 pb-5 border-b border-[#181624]/8 dark:border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="text-[#181624] dark:text-[#F6F5FA]">
                        <AnimatedLogo
                          width={34}
                          height={34}
                          strokeColor="currentColor"
                          strokeWidth={180}
                          duration={2500}
                          loop={false}
                        />
                      </div>
                      <div>
                        <p className="text-lg font-bold tracking-tight text-[#181624] dark:text-[#F6F5FA] font-display">
                          tripleS
                        </p>
                        <p className="text-[0.6875rem] font-mono text-[#66627A] dark:text-[#A39EB8]">The Idol of All Possibilities</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={closeMenu}
                      className="p-2 rounded-full bg-[#F5F3FA] dark:bg-[#141224] text-[#66627A] dark:text-[#A39EB8] hover:text-[#181624] dark:hover:text-[#F6F5FA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF]"
                      aria-label="Close navigation menu"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>

                  <ul className="space-y-1.5" role="list">
                    <li>
                      <Link
                        href="/"
                        onClick={closeMenu}
                        aria-current={pathname === "/" ? "page" : undefined}
                        className="flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-sm font-medium text-[#66627A] dark:text-[#A39EB8] hover:text-[#181624] dark:hover:text-[#F6F5FA] hover:bg-[#F5F3FA] dark:hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF]"
                      >
                        <Home className="h-4 w-4 text-[#66627A] dark:text-[#A39EB8]" aria-hidden="true" />
                        <span>Home</span>
                      </Link>
                    </li>
                    {NAV_LINKS.map((item, index) => {
                      const IconComponent = item.icon
                      const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href))
                      return (
                        <motion.li
                          key={item.name}
                          initial={shouldReduceMotion ? false : { opacity: 0, x: 15 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: shouldReduceMotion ? 0.01 : 0.2,
                            delay: shouldReduceMotion ? 0 : index * 0.04,
                          }}
                        >
                          <Link
                            href={item.href}
                            onClick={closeMenu}
                            aria-current={isActive ? "page" : undefined}
                            className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF] ${
                              isActive
                                ? "bg-[#635BFF]/10 text-[#635BFF] dark:bg-[#A89BFF]/15 dark:text-[#A89BFF] font-semibold"
                                : "text-[#66627A] dark:text-[#A39EB8] hover:text-[#181624] dark:hover:text-[#F6F5FA] hover:bg-[#F5F3FA] dark:hover:bg-white/5"
                            }`}
                          >
                            <IconComponent className={`h-4 w-4 ${isActive ? "text-[#635BFF] dark:text-[#A89BFF]" : "text-[#66627A] dark:text-[#A39EB8]"}`} aria-hidden="true" />
                            <span>{item.name}</span>
                            {isActive && (
                              <div className="ml-auto w-9 h-2.5 text-[#635BFF] dark:text-[#A89BFF] shrink-0">
                                <WavDoodle animate={false} strokeWidth={2.4} variant={item.href} />
                              </div>
                            )}
                          </Link>
                        </motion.li>
                      )
                    })}
                  </ul>
                </div>

                {/* Drawer Footer & Theme Toggle */}
                <div className="pt-6 border-t border-zinc-200 dark:border-white/10 space-y-4">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">
                      Appearance
                    </span>
                    <ThemePillToggle />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-mono text-zinc-500">
                      &copy; {new Date().getFullYear()} tripleS
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 px-2 py-0.5 rounded-full">
                      Fan Directory
                    </span>
                  </div>
                </div>
              </div>
            </motion.nav>
          </dialog>
        )}
      </AnimatePresence>
    </>
  )
}