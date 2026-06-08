import { cn } from "./Button"

export function Badge({
  children,
  className,
  variant = 'primary'
}: {
  children: React.ReactNode,
  className?: string,
  variant?: 'primary' | 'secondary' | 'outline'
}) {
  const variants = {
    primary: 'bg-primary/20 text-primary border-primary/20',
    secondary: 'bg-secondary text-secondary-foreground border-border',
    outline: 'border border-border text-muted-foreground',
  }

  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-colors",
      variants[variant],
      className
    )}>
      {children}
    </span>
  )
}
