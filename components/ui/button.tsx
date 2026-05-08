import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-xl border text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "border-primary bg-primary px-4 py-2 text-primary-foreground shadow-[0_10px_24px_rgba(249,183,102,0.18)] hover:bg-primary/90 hover:shadow-[0_12px_28px_rgba(249,183,102,0.24)]",
        secondary: "border-border bg-card px-4 py-2 text-foreground hover:border-muted-foreground/40 hover:bg-muted/80",
        ghost: "border-transparent bg-transparent px-3 py-2 text-foreground hover:bg-muted/80",
        destructive: "border-destructive bg-destructive px-4 py-2 text-destructive-foreground hover:opacity-90"
      },
      size: {
        default: "h-10",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-5 text-base"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
