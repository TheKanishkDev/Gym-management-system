import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

export function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  const variantClasses = variant === "primary"
    ? "bg-[#17211b] text-white hover:bg-[#29372d] focus-visible:outline-accent"
    : "border border-line bg-white text-foreground hover:bg-accent-soft focus-visible:outline-accent";

  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-60 ${variantClasses} ${className}`}
      {...props}
    />
  );
}
