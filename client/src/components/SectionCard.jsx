export default function SectionCard({
  eyebrow,
  title,
  action,
  children,
  className = ""
}) {
  return (
    <section className={`soft-panel p-6 ${className}`}>
      {(eyebrow || title || action) && (
        <div className="mb-5 flex flex-col gap-3 border-b border-border/70 pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                {eyebrow}
              </p>
            ) : null}
            {title ? <h2 className="mt-2 text-2xl text-ink">{title}</h2> : null}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

