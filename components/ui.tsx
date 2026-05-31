import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowLeftIcon } from "./icons";

function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "filled" | "outline";
  fullWidth?: boolean;
};

export function Button({
  variant = "filled",
  fullWidth,
  className,
  children,
  ...rest
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-semibold transition active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 disabled:cursor-not-allowed";
  const styles =
    variant === "filled"
      ? "bg-maroon text-cream shadow-lg shadow-maroon/25 hover:bg-maroon-dark"
      : "border-2 border-maroon text-maroon hover:bg-maroon/5";
  return (
    <button
      className={cx(base, styles, fullWidth && "w-full", className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export function TextLink({
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="text-sm font-medium text-maroon/80 underline-offset-4 hover:text-maroon hover:underline"
      {...rest}
    >
      {children}
    </button>
  );
}

/** Dark rounded pill button (Back / Flip) used over the camera. */
export function PillButton({
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full bg-black/55 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition active:scale-95",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function TopBar({
  title,
  subtitle,
  onBack,
  right,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  onBack?: () => void;
  right?: ReactNode;
}) {
  return (
    <header className="flex items-center gap-3 px-5 pt-5 pb-3">
      {onBack ? (
        <button
          onClick={onBack}
          aria-label="Back"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream-deep text-ink transition active:scale-95"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
      ) : (
        <span className="h-10 w-10 shrink-0" />
      )}

      <div className="min-w-0 flex-1 text-center">
        {title && (
          <h1 className="font-serif text-xl font-semibold leading-tight text-maroon">
            {title}
          </h1>
        )}
        {subtitle && (
          <p className="truncate text-xs text-ink-soft">{subtitle}</p>
        )}
      </div>

      <div className="flex h-10 w-10 shrink-0 items-center justify-end">
        {right}
      </div>
    </header>
  );
}

/** Rounded image card used for previews and results. */
export function PhotoCard({
  src,
  alt,
  children,
  className,
}: {
  src?: string;
  alt: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "relative overflow-hidden rounded-3xl bg-cream-deep shadow-xl shadow-maroon/10 ring-1 ring-black/5",
        className
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : null}
      {children}
    </div>
  );
}
