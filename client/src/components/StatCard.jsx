import { ArrowUpRight } from "lucide-react";

export default function StatCard({ label, value, helper }) {
  return (
    <div className="rounded-[24px] border border-border/70 bg-white/80 p-5 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">{label}</p>
          <p className="mt-3 text-3xl font-extrabold text-ink">{value}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-highlight text-primary">
          <ArrowUpRight size={18} />
        </span>
      </div>
      <p className="mt-4 text-sm text-muted">{helper}</p>
    </div>
  );
}

