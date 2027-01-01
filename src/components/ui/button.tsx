import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Sharp, rectangular buttons only. There is intentionally no "pill" variant.
 */
const base =
  "inline-flex items-center justify-center gap-3 rounded-none border font-mono text-[11px] uppercase tracking-[0.24em] " +
  "transition-[background-color,color,border-color] duration-300 ease-cinematic disabled:pointer-events-none disabled:opacity-40";

const variants = {
  solid: "border-fg bg-fg text-ink hover:bg-transparent hover:text-fg",
  outline: "border-line bg-transparent text-fg hover:border-fg",
  ghost: "border-transparent bg-transparent text-muted hover:text-fg",
} as const;

const sizes = {
  sm: "h-9 px-4",
  md: "h-12 px-6",
  lg: "h-14 px-8",
  icon: "h-10 w-10",
} as const;

export type ButtonStyleProps = { variant?: keyof typeof variants; size?: keyof typeof sizes };

export function buttonClass({ variant = "solid", size = "md" }: ButtonStyleProps = {}, className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyleProps>(
  function Button({ variant, size, className, type = "button", ...props }, ref) {
    return <button ref={ref} type={type} className={buttonClass({ variant, size }, className)} {...props} />;
  },
);

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & ButtonStyleProps) {
  return <Link className={buttonClass({ variant, size }, className)} {...props} />;
}
