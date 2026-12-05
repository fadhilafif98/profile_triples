"use client"

import Link from "next/link"
import { ArrowLeft, Home } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FCFCFE] dark:bg-[#0B0A14] text-[#181624] dark:text-[#F6F5FA] flex flex-col items-center justify-center px-4 selection:bg-[#635BFF]/20 selection:text-[#181624] dark:selection:bg-[#A89BFF]/30 dark:selection:text-[#F6F5FA] transition-colors">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F3FA] dark:bg-[#141224] border border-[#181624]/8 dark:border-white/10 text-xs font-mono uppercase tracking-widest text-[#66627A] dark:text-[#A39EB8]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#635BFF] dark:bg-[#A89BFF]" aria-hidden="true" />
          <span>404 &bull; Dimension Not Found</span>
        </div>

        <h1 className="text-8xl md:text-9xl font-display font-black tracking-tight text-[#181624] dark:text-[#F6F5FA]">
          404
        </h1>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-display font-black text-[#181624] dark:text-[#F6F5FA] tracking-tight">
            Page Not Found
          </h2>
          <p className="text-sm text-[#66627A] dark:text-[#A39EB8] leading-relaxed font-sans">
            The member profile, Dimension, or release you are looking for could not be found.
          </p>
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="btn-primary btn-magnetic"
          >
            <Home className="h-4 w-4" />
            <span>Home Directory</span>
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="btn-secondary"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>
        </div>
      </div>
    </div>
  )
}