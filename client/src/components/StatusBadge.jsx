const toneMap = {
  open: "border-emerald-200 bg-emerald-50 text-emerald-700",
  matched: "border-sky-200 bg-sky-50 text-sky-700",
  closed: "border-slate-200 bg-slate-100 text-slate-700",
  active: "border-primary/20 bg-highlight text-primary",
  overdue: "border-amber-200 bg-amber-50 text-amber-700",
  draft: "border-slate-200 bg-slate-100 text-slate-700",
  sent: "border-sky-200 bg-sky-50 text-sky-700",
  paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-rose-200 bg-rose-50 text-rose-700",
  lend: "border-primary/20 bg-highlight text-primary",
  borrow: "border-indigo-200 bg-indigo-50 text-indigo-700",
  low: "border-emerald-200 bg-emerald-50 text-emerald-700",
  medium: "border-amber-200 bg-amber-50 text-amber-700",
  high: "border-rose-200 bg-rose-50 text-rose-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  "in-review": "border-sky-200 bg-sky-50 text-sky-700",
  verified: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
  conservative: "border-slate-200 bg-slate-100 text-slate-700",
  balanced: "border-primary/20 bg-highlight text-primary",
  aggressive: "border-indigo-200 bg-indigo-50 text-indigo-700",
  standard: "border-slate-200 bg-slate-100 text-slate-700",
  priority: "border-sky-200 bg-sky-50 text-sky-700",
  urgent: "border-rose-200 bg-rose-50 text-rose-700",
  emi: "border-primary/20 bg-highlight text-primary",
  "interest-only": "border-amber-200 bg-amber-50 text-amber-700",
  bullet: "border-indigo-200 bg-indigo-50 text-indigo-700",
  excellent: "border-emerald-200 bg-emerald-50 text-emerald-700",
  strong: "border-sky-200 bg-sky-50 text-sky-700",
  fair: "border-amber-200 bg-amber-50 text-amber-700",
  building: "border-indigo-200 bg-indigo-50 text-indigo-700"
};

export default function StatusBadge({ value }) {
  const tone = toneMap[value] || "border-border bg-white text-ink";

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${tone}`}
    >
      {String(value).replace(/-/g, " ")}
    </span>
  );
}
