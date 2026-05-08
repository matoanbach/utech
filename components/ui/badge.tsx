import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium", {
  variants: {
    variant: {
      default: "border-primary/40 bg-primary/10 text-primary",
      secondary: "border-secondary/40 bg-secondary/10 text-secondary",
      accent: "border-accent/40 bg-accent/10 text-accent",
      muted: "border-border bg-muted text-muted-foreground"
    }
  },
  defaultVariants: {
    variant: "default"
  }
})

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}
