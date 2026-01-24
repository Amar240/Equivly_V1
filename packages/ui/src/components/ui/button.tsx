import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

// Needs: pnpm add class-variance-authority
// I missed installing this, will add it.

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-bold ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:translate-y-[2px] active:border-b-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground border-b-4 border-b-primary/60 hover:bg-primary/90 active:border-b-0",
        destructive:
          "bg-destructive text-destructive-foreground border-b-4 border-b-destructive/60 hover:bg-destructive/90 active:border-b-0",
        outline:
          "border-2 border-slate-200 bg-background hover:bg-slate-100 hover:text-accent-foreground border-b-4 active:border-b-0 text-slate-500",
        secondary:
          "bg-secondary text-secondary-foreground border-b-4 border-b-secondary/60 hover:bg-secondary/80 active:border-b-0",
        ghost: "hover:bg-accent hover:text-accent-foreground border-b-4 border-transparent active:border-b-0",
        link: "text-primary underline-offset-4 hover:underline !border-0 !translate-y-0",
        success: 
          "bg-success text-success-foreground border-b-4 border-b-green-700 hover:bg-success/90 active:border-b-0",
      },
      size: {
        default: "h-11 px-4 py-2",
        sm: "h-9 rounded-lg px-3",
        lg: "h-14 rounded-2xl px-8 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
