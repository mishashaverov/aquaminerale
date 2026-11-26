import { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'

import { cn } from '../lib/utils'

export function Button({ className, variant = 'default', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default' | 'outline' | 'ghost' }) {
  return <button className={cn('inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50', variant === 'default' && 'border-foreground bg-foreground text-background hover:bg-foreground/90', variant === 'outline' && 'border-input bg-background hover:bg-accent hover:text-accent-foreground', variant === 'ghost' && 'border-transparent hover:bg-accent', className)} {...props} />
}
export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) { return <input className={cn('flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring', className)} {...props} /> }
export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea className={cn('flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring', className)} {...props} /> }
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={cn('rounded-lg border bg-background text-foreground', className)} {...props} /> }
export function Badge({ className, children }: { className?: string; children: ReactNode }) { return <span className={cn('inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs', className)}>{children}</span> }
export function Separator({ className }: { className?: string }) { return <div className={cn('h-px w-full bg-border', className)} /> }
