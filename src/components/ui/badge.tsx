import * as React from "react"
import { cn } from "@/lib/utils"

function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { variant?: "default" | "critical" | "high" | "medium" | "low" | "outline" }) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "border-transparent bg-gray-100 text-gray-900 hover:bg-gray-100/80 dark:bg-gray-800 dark:text-gray-50": variant === "default",
          "border-transparent bg-red-500 text-white hover:bg-red-500/80": variant === "critical",
          "border-transparent bg-orange-500 text-white hover:bg-orange-500/80": variant === "high",
          "border-transparent bg-yellow-500 text-white hover:bg-yellow-500/80": variant === "medium",
          "border-transparent bg-green-500 text-white hover:bg-green-500/80": variant === "low",
          "text-foreground": variant === "outline",
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
