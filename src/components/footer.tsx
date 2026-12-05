import { FaDiscord, FaInstagram, FaSpotify, FaTiktok, FaTwitter, FaYoutube } from "@/components/brand-icons"

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-[#F5F3FA]/70 dark:bg-[#0B0A14] transition-colors">
      <div className="spectrum-24-bar" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 border-t border-[#181624]/8 dark:border-white/10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Left Column: Brand & Attribution */}
          <div className="flex flex-col items-center md:items-start gap-1 text-center md:text-left">
            <div className="flex items-center gap-2.5">
              <p className="text-base sm:text-lg font-bold tracking-tight text-[#181624] dark:text-[#F6F5FA] font-display">
                tripleS
              </p>
              <span className="text-xs font-medium text-[#66627A] dark:text-[#A39EB8]">
                We are one and also twenty-four.
              </span>
            </div>
            <p className="text-[#66627A] dark:text-[#A39EB8] text-xs">
              &copy; {currentYear} Fan Directory for WAV &middot; All media &copy; MODHAUS
            </p>
          </div>

          {/* Right Column: Social Media Links */}
          <div className="flex items-center gap-2 text-[#66627A] dark:text-[#A39EB8]">
            <a
              href="https://www.youtube.com/@triplescosmos"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-white/80 dark:bg-[#141224] border border-[#181624]/8 dark:border-white/10 hover:border-[#635BFF]/40 dark:hover:border-[#A89BFF]/40 hover:text-[#635BFF] dark:hover:text-[#A89BFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF]"
              aria-label="YouTube"
            >
              <FaYoutube className="h-3.5 w-3.5" />
            </a>

            <a
              href="https://twitter.com/triplescosmos"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-white/80 dark:bg-[#141224] border border-[#181624]/8 dark:border-white/10 hover:border-[#635BFF]/40 dark:hover:border-[#A89BFF]/40 hover:text-[#635BFF] dark:hover:text-[#A89BFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF]"
              aria-label="Twitter"
            >
              <FaTwitter className="h-3.5 w-3.5" />
            </a>

            <a
              href="https://www.instagram.com/triplescosmos/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-white/80 dark:bg-[#141224] border border-[#181624]/8 dark:border-white/10 hover:border-[#635BFF]/40 dark:hover:border-[#A89BFF]/40 hover:text-[#635BFF] dark:hover:text-[#A89BFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF]"
              aria-label="Instagram"
            >
              <FaInstagram className="h-3.5 w-3.5" />
            </a>

            <a
              href="https://open.spotify.com/artist/5Z71xE9prhpHrqL5thVMyK"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-white/80 dark:bg-[#141224] border border-[#181624]/8 dark:border-white/10 hover:border-[#635BFF]/40 dark:hover:border-[#A89BFF]/40 hover:text-[#635BFF] dark:hover:text-[#A89BFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF]"
              aria-label="Spotify"
            >
              <FaSpotify className="h-3.5 w-3.5" />
            </a>

            <a
              href="https://www.tiktok.com/@triplescosmos"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-white/80 dark:bg-[#141224] border border-[#181624]/8 dark:border-white/10 hover:border-[#635BFF]/40 dark:hover:border-[#A89BFF]/40 hover:text-[#635BFF] dark:hover:text-[#A89BFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF]"
              aria-label="TikTok"
            >
              <FaTiktok className="h-3.5 w-3.5" />
            </a>

            <a
              href="https://discord.gg/triplescosmos"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-white/80 dark:bg-[#141224] border border-[#181624]/8 dark:border-white/10 hover:border-[#635BFF]/40 dark:hover:border-[#A89BFF]/40 hover:text-[#635BFF] dark:hover:text-[#A89BFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF]"
              aria-label="Discord"
            >
              <FaDiscord className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}