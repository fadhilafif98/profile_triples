"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

const emptySubscribe = () => () => {}

export function ThemeToggle({
  className = "",
  variant = "default",
}: {
  className?: string
  variant?: "default" | "hero"
}) {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  if (!mounted) {
    return (
      <div
        aria-hidden="true"
        className={`w-11 h-11 rounded-full border ${
          variant === "hero"
            ? "border-white/20 bg-black/35"
            : "border-[#181624]/8 dark:border-white/10 bg-[#F5F3FA] dark:bg-[#141224]"
        } ${className}`}
      />
    )
  }

  const isDark = resolvedTheme === "dark" || theme === "dark"
  const variantClasses =
    variant === "hero"
      ? "bg-black/40 border-white/25 text-white hover:bg-black/60 hover:text-white focus-visible:ring-white focus-visible:ring-offset-black/70"
      : "bg-[#FCFCFE]/85 dark:bg-[#141224]/85 border-[#181624]/10 dark:border-white/10 text-[#181624] dark:text-[#F6F5FA] hover:text-[#635BFF] dark:hover:text-[#A89BFF] hover:bg-[#F5F3FA] dark:hover:bg-[#1B1830] focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF] focus-visible:ring-offset-[#FCFCFE] dark:focus-visible:ring-offset-[#0B0A14]"

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Dark mode"
      aria-pressed={isDark}
      className={`relative inline-flex items-center justify-center w-11 h-11 rounded-full border shadow-md backdrop-blur-md transition-[background-color,border-color,color,transform] duration-300 hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${variantClasses} ${className}`}
    >
      {isDark ? (
        <Sun
          className="h-4.5 w-4.5 transition-transform duration-300 rotate-0 hover:rotate-45 motion-reduce:transition-none motion-reduce:hover:rotate-0 text-amber-400"
          aria-hidden="true"
        />
      ) : (
        <Moon
          className="h-4.5 w-4.5 transition-transform duration-300 -rotate-12 hover:rotate-0 motion-reduce:transition-none motion-reduce:rotate-0"
          aria-hidden="true"
        />
      )}
    </button>
  )
}

export function ThemePillToggle({ className = "" }: { className?: string }) {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  if (!mounted) {
    return (
      <div
        aria-hidden="true"
        className={`w-full h-13 rounded-full bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 animate-pulse motion-reduce:animate-none ${className}`}
      />
    )
  }

  const isDark = resolvedTheme === "dark" || theme === "dark"

  return (
    <div
      role="group"
      aria-label="Theme selection"
      className={`w-full p-1 rounded-full bg-[#F5F3FA] dark:bg-[#141224] border border-[#181624]/8 dark:border-white/10 flex items-center justify-between shadow-inner ${className}`}
    >
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-pressed={!isDark}
        className={`flex-1 min-h-11 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full text-xs font-mono transition-[background-color,border-color,color,box-shadow] duration-300 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F3FA] dark:focus-visible:ring-offset-[#141224] ${
          !isDark
            ? "bg-white text-[#181624] font-bold shadow-md border border-[#181624]/8"
            : "text-[#66627A] hover:text-[#181624] dark:text-[#A39EB8] dark:hover:text-[#F6F5FA]"
        }`}
      >
        <Sun className={`h-3.5 w-3.5 ${!isDark ? "text-amber-500" : "text-[#66627A] dark:text-[#A39EB8]"}`} aria-hidden="true" />
        <span>Light</span>
      </button>

      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-pressed={isDark}
        className={`flex-1 min-h-11 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full text-xs font-mono transition-[background-color,border-color,color,box-shadow] duration-300 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F3FA] dark:focus-visible:ring-offset-[#141224] ${
          isDark
            ? "bg-[#1B1830] text-[#F6F5FA] font-bold shadow-md border border-white/10"
            : "text-[#66627A] hover:text-[#181624] dark:text-[#A39EB8] dark:hover:text-[#F6F5FA]"
        }`}
      >
        <Moon className={`h-3.5 w-3.5 ${isDark ? "text-[#A89BFF]" : "text-[#66627A]"}`} aria-hidden="true" />
        <span>Dark</span>
      </button>
    </div>
  )
}
