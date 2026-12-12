import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-dashed border-foreground/15 px-8 py-20 text-center">
      <span aria-hidden className="grid grid-cols-2 gap-1">
        <span className="size-4 bg-foreground" />
        <span className="size-4 bg-brand" />
        <span className="size-4 bg-brand" />
        <span className="size-4 bg-foreground" />
      </span>
      <h2 className="mt-8 font-display text-3xl text-foreground">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
      {action ? <div className="mt-8">{action}</div> : null}
    </div>
  );
}
