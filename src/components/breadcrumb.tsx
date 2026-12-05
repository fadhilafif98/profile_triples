import Link from "next/link"
import { ChevronRight } from "lucide-react"

export interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  action?: React.ReactNode
  className?: string
}

export default function Breadcrumb({ items, action, className = "" }: BreadcrumbProps) {
  // Always prepend Home as root breadcrumb item
  const allItems: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    ...items,
  ]

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center justify-between flex-wrap gap-2.5 sm:gap-3 pb-3.5 sm:pb-4 mb-6 sm:mb-8 md:mb-10 border-b border-[#181624]/8 dark:border-white/10 text-xs font-mono ${className}`}
    >
      <ol className="flex items-center gap-1.5 sm:gap-2 flex-wrap min-w-0">
        {allItems.map((item, index) => {
          const isLast = index === allItems.length - 1
          return (
            <li key={index} className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              {index > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="h-3 w-3 text-[#66627A] dark:text-[#A39EB8] shrink-0"
                />
              )}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="font-semibold text-[#181624] dark:text-[#F6F5FA]"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="text-[#66627A] dark:text-[#A39EB8] hover:text-[#635BFF] dark:hover:text-[#A89BFF] hover:underline focus-visible:underline underline-offset-4 transition-colors shrink-0"
                >
                  {item.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>

      {action && <div className="flex items-center gap-2 shrink-0 max-sm:w-full">{action}</div>}
    </nav>
  )
}
