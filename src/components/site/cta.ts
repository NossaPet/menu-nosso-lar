// Shared call-to-action styles for the public site.
const base =
  "group inline-flex min-h-12 items-center justify-center gap-3 px-7 py-3.5 text-[0.72rem] font-medium uppercase tracking-[0.22em] transition-all duration-500 ease-soft focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]";

export const ctaBrand = `${base} bg-brand text-brand-foreground hover:bg-ink-foreground`;
export const ctaDark = `${base} bg-ink text-ink-foreground hover:bg-brand hover:text-brand-foreground`;
export const ctaOutline = `${base} border border-foreground/25 text-foreground hover:border-foreground hover:bg-foreground hover:text-background`;
export const ctaOutlineLight = `${base} border border-ink-foreground/35 text-ink-foreground hover:border-ink-foreground hover:bg-ink-foreground hover:text-ink`;
