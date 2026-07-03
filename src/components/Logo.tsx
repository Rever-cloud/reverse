import { cn } from "@/lib/utils";

export function Logo({ className, size = 40 }: { className?: string; size?: number }) {
  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center rounded-xl font-black",
        "bg-gradient-to-br from-[#1a0000] via-black to-[#0a0000] border border-primary/40",
        "shadow-[0_0_24px_-4px_var(--crimson-glow)]",
        className,
      )}
      style={{ width: size, height: size }}
      aria-label="Reverse AI logo"
    >
      <span
        className="text-primary drop-shadow-[0_0_12px_var(--crimson-glow)]"
        style={{ fontSize: size * 0.6, lineHeight: 1, transform: "scaleX(-1)" }}
      >
        R
      </span>
    </div>
  );
}
