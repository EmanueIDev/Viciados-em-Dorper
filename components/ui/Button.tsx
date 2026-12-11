import Link from "next/link";
import { ReactNode } from "react";

type ButtonProps = {
  children: ReactNode;
  variant?: "primary" | "danger" | "secondary" | "outline";
  fullWidth?: boolean;
  href?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
};

const variantes = {
  primary: "bg-dorper-green text-dorper-cream hover:bg-green-700 active:scale-[0.99]",
  danger: "bg-dorper-red text-dorper-cream hover:bg-red-700 active:scale-[0.99]",
  secondary: "bg-zinc-800 text-dorper-cream hover:bg-zinc-700 border border-zinc-700",
  outline: "bg-transparent border-2 border-dorper-cream/40 text-dorper-cream hover:border-dorper-cream hover:bg-white/5",
};

export function Button({
  children,
  variant = "primary",
  fullWidth = false,
  href,
  type = "button",
  disabled = false,
  onClick,
  className = "",
}: ButtonProps) {
  const baseClasses = [
    "inline-flex items-center justify-center gap-2 cursor-pointer rounded-lg py-3 font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed select-none",
    variantes[variant],
    fullWidth ? "w-full text-center" : "px-6",
    className,
  ].join(" ");

  // Com href vira um link (navegação do Next); sem href, um botão comum.
  if (href && !disabled) {
    return (
      <Link href={href} className={baseClasses}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={baseClasses}
    >
      {children}
    </button>
  );
}
