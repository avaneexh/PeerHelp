import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";
import { useAuthStore } from "../store/useAuthStore";
import { usePlatformStore } from "../store/usePlatformStore";
import {
  estimateInstallment,
  formatCurrency,
  formatDate,
  formatLabel
} from "../utils/formatters";

const defaultListing = {
  kind: "borrow",
  title: "",
  purpose: "",
  category: "working-capital",
  amount: 100000,
  minimumCommitment: 25000,
  interestRate: 12,
  tenureMonths: 12,
  repaymentFrequency: "monthly",
  repaymentMode: "emi",
  riskBand: "medium",
  borrowerScoreBand: "fair",
  fundingSpeed: "standard",
  city: "",
  collateral: "",
  description: "",
  targetCloseDate: ""
};

const categoryOptions = [
  "working-capital",
  "inventory",
  "medical",
  "education",
  "equipment",
  "short-term",
  "growth",
  "personal",
  "emergency"
];

const initialFilters = {
  search: "",
  kind: "all",
  riskBand: "all",
  category: "all",
  fundingSpeed: "all"
};

export default function MarketplacePage() {
  const user = useAuthStore((state) => state.user);
  const [form, setForm] = useState(defaultListing);
  const [filters, setFilters] = useState(initialFilters);
  const listings = usePlatformStore((state) => state.listings);
  const myListings = usePlatformStore((state) => state.myListings);
  const createListing = usePlatformStore((state) => state.createListing);
  const fetchListings = usePlatformStore((state) => state.fetchListings);
  const matchListing = usePlatformStore((state) => state.matchListing);
  const loading = usePlatformStore((state) => state.loading);
  const error = usePlatformStore((state) => state.error);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const marketplace = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase();

    return listings
      .filter((listing) => listing.owner?._id !== user?._id)
      .filter((listing) => (filters.kind === "all" ? true : listing.kind === filters.kind))
      .filter((listing) =>
        filters.riskBand === "all" ? true : listing.riskBand === filters.riskBand
      )
      .filter((listing) =>
        filters.category === "all" ? true : listing.category === filters.category
      )
      .filter((listing) =>
        filters.fundingSpeed === "all"
          ? true
          : listing.fundingSpeed === filters.fundingSpeed
      )
      .filter((listing) => {
        if (!searchTerm) {
          return true;
        }

        const haystack = [
          listing.title,
          listing.purpose,
          listing.description,
          listing.city,
          listing.collateral,
          listing.owner?.companyName,
          listing.owner?.name
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(searchTerm);
      })
      .sort((left, right) => {
        if (left.fundingSpeed === "urgent" && right.fundingSpeed !== "urgent") {
          return -1;
        }

        if (right.fundingSpeed === "urgent" && left.fundingSpeed !== "urgent") {
          return 1;
        }

        return new Date(right.createdAt) - new Date(left.createdAt);
      });
  }, [filters, listings, user?._id]);

  const marketStats = useMemo(
    () => ({
      opportunities: marketplace.length,
      borrowRequests: marketplace.filter((listing) => listing.kind === "borrow").length,
      lendingOffers: marketplace.filter((listing) => listing.kind === "lend").length,
      urgentCount: marketplace.filter((listing) => listing.fundingSpeed === "urgent").length
    }),
    [marketplace]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: ["amount", "minimumCommitment", "interestRate", "tenureMonths"].includes(
        name
      )
        ? Number(value)
        : value
    }));
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const success = await createListing({
      ...form,
      targetCloseDate: form.targetCloseDate || undefined
    });

    if (success) {
      setForm(defaultListing);
    }
  };

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-[24px] border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[0.95fr_minmax(0,1.05fr)]">
        <SectionCard
          eyebrow="New listing"
          title="Create a borrow request or lending offer"
          action={loading ? <span className="tag-chip">Saving...</span> : null}
        >
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Listing type</span>
                <select name="kind" value={form.kind} onChange={handleChange}>
                  <option value="borrow">Borrow request</option>
                  <option value="lend">Lending offer</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Category</span>
                <select name="category" value={form.category} onChange={handleChange}>
                  {categoryOptions.map((option) => (
                    <option key={option} value={option}>
                      {formatLabel(option)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Title</span>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Bridge capital for inventory expansion"
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">City</span>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Delhi NCR"
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink">Purpose</span>
              <input
                name="purpose"
                value={form.purpose}
                onChange={handleChange}
                placeholder="Funding working capital for a seasonal demand spike"
                required
              />
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Amount</span>
                <input
                  type="number"
                  min="1"
                  name="amount"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">
                  Minimum commitment
                </span>
                <input
                  type="number"
                  min="0"
                  name="minimumCommitment"
                  value={form.minimumCommitment}
                  onChange={handleChange}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Interest rate %</span>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  name="interestRate"
                  value={form.interestRate}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Tenure months</span>
                <input
                  type="number"
                  min="1"
                  name="tenureMonths"
                  value={form.tenureMonths}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Close by</span>
                <input
                  type="date"
                  name="targetCloseDate"
                  value={form.targetCloseDate}
                  onChange={handleChange}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Repayment cycle</span>
                <select
                  name="repaymentFrequency"
                  value={form.repaymentFrequency}
                  onChange={handleChange}
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Repayment mode</span>
                <select name="repaymentMode" value={form.repaymentMode} onChange={handleChange}>
                  <option value="emi">EMI style</option>
                  <option value="interest-only">Interest only</option>
                  <option value="bullet">Bullet payoff</option>
                </select>
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Risk band</span>
                <select name="riskBand" value={form.riskBand} onChange={handleChange}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">
                  Borrower score
                </span>
                <select
                  name="borrowerScoreBand"
                  value={form.borrowerScoreBand}
                  onChange={handleChange}
                >
                  <option value="excellent">Excellent</option>
                  <option value="strong">Strong</option>
                  <option value="fair">Fair</option>
                  <option value="building">Building</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Funding speed</span>
                <select name="fundingSpeed" value={form.fundingSpeed} onChange={handleChange}>
                  <option value="standard">Standard</option>
                  <option value="priority">Priority</option>
                  <option value="urgent">Urgent</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink">Collateral / comfort</span>
              <input
                name="collateral"
                value={form.collateral}
                onChange={handleChange}
                placeholder="Inventory pledge, cash-flow-backed, director guarantee, or unsecured"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink">Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Include deal structure, collateral, repayment comfort, borrower story, or target lender profile."
              />
            </label>

            <div className="rounded-[24px] bg-highlight/80 p-4">
              <p className="text-sm font-semibold text-muted">Estimated average installment</p>
              <p className="mt-2 text-3xl font-extrabold text-primary">
                {formatCurrency(estimateInstallment(form))}
              </p>
              <p className="mt-2 text-sm text-muted">
                Based on listed amount, tenure, and repayment mode.
              </p>
            </div>

            <button type="submit" className="primary-button w-full" disabled={loading}>
              Publish listing
            </button>
          </form>
        </SectionCard>

        <SectionCard
          eyebrow="Open market"
          title="Available opportunities"
          action={loading ? <span className="tag-chip">Refreshing...</span> : null}
        >
          <div className="grid gap-4 rounded-[24px] border border-border bg-highlight/70 p-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[20px] bg-white/85 p-4">
              <p className="text-sm font-semibold text-muted">Open opportunities</p>
              <p className="mt-2 text-3xl font-extrabold text-ink">{marketStats.opportunities}</p>
            </div>
            <div className="rounded-[20px] bg-white/85 p-4">
              <p className="text-sm font-semibold text-muted">Borrow requests</p>
              <p className="mt-2 text-3xl font-extrabold text-ink">{marketStats.borrowRequests}</p>
            </div>
            <div className="rounded-[20px] bg-white/85 p-4">
              <p className="text-sm font-semibold text-muted">Lending offers</p>
              <p className="mt-2 text-3xl font-extrabold text-ink">{marketStats.lendingOffers}</p>
            </div>
            <div className="rounded-[20px] bg-white/85 p-4">
              <p className="text-sm font-semibold text-muted">Urgent deals</p>
              <p className="mt-2 text-3xl font-extrabold text-ink">{marketStats.urgentCount}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <label className="relative block md:col-span-2 xl:col-span-1">
              <span className="mb-2 block text-sm font-semibold text-ink">Search</span>
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-[46px] text-muted"
              />
              <input
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search title, city, purpose, or collateral"
                className="pl-11"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink">Type</span>
              <select name="kind" value={filters.kind} onChange={handleFilterChange}>
                <option value="all">All</option>
                <option value="borrow">Borrow requests</option>
                <option value="lend">Lending offers</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink">Risk</span>
              <select name="riskBand" value={filters.riskBand} onChange={handleFilterChange}>
                <option value="all">All</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink">Speed</span>
              <select
                name="fundingSpeed"
                value={filters.fundingSpeed}
                onChange={handleFilterChange}
              >
                <option value="all">All</option>
                <option value="standard">Standard</option>
                <option value="priority">Priority</option>
                <option value="urgent">Urgent</option>
              </select>
            </label>
          </div>

          <label className="mt-4 block">
            <span className="mb-2 block text-sm font-semibold text-ink">Category</span>
            <select name="category" value={filters.category} onChange={handleFilterChange}>
              <option value="all">All categories</option>
              {categoryOptions.map((option) => (
                <option key={option} value={option}>
                  {formatLabel(option)}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-6 space-y-4">
            {marketplace.length ? (
              marketplace.map((listing) => (
                <div
                  key={listing._id}
                  className="rounded-[26px] border border-border bg-white/80 p-5 shadow-card"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <StatusBadge value={listing.kind} />
                    <StatusBadge value={listing.status} />
                    <StatusBadge value={listing.riskBand} />
                    <StatusBadge value={listing.fundingSpeed} />
                    <StatusBadge value={listing.borrowerScoreBand} />
                  </div>

                  <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        {formatLabel(listing.category)}
                      </p>
                      <h3 className="mt-2 text-2xl text-ink">{listing.title}</h3>
                      <p className="mt-2 text-sm text-muted">{listing.purpose}</p>
                      <p className="mt-3 text-sm text-muted">
                        {listing.owner?.companyName || listing.owner?.name}
                        {listing.city ? ` / ${listing.city}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-col items-start gap-3 md:items-end">
                      <StatusBadge value={listing.owner?.kycStatus || "pending"} />
                      <button
                        type="button"
                        onClick={() => matchListing(listing._id)}
                        className="primary-button"
                        disabled={loading || listing.status !== "open"}
                      >
                        Match listing
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 md:grid-cols-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Amount
                      </p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {formatCurrency(listing.amount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Interest
                      </p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {listing.interestRate}% APR
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Tenure
                      </p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {listing.tenureMonths} months
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Avg installment
                      </p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {formatCurrency(estimateInstallment(listing))}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-3">
                    <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      Repayment: {formatLabel(listing.repaymentMode)} /{" "}
                      {formatLabel(listing.repaymentFrequency)}
                    </div>
                    <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      Min ticket:{" "}
                      {listing.minimumCommitment
                        ? formatCurrency(listing.minimumCommitment)
                        : "Full ticket"}
                    </div>
                    <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      Close by: {formatDate(listing.targetCloseDate)}
                    </div>
                  </div>

                  {listing.collateral ? (
                    <p className="mt-4 rounded-2xl border border-border bg-white px-4 py-3 text-sm text-muted">
                      Collateral / comfort: {listing.collateral}
                    </p>
                  ) : null}

                  {listing.description ? (
                    <p className="mt-4 rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      {listing.description}
                    </p>
                  ) : null}

                  <p className="mt-4 text-xs font-medium uppercase tracking-[0.12em] text-muted">
                    Posted {formatDate(listing.createdAt)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted">
                No opportunities matched the current filters. Try widening the search or publish a
                listing to seed the marketplace.
              </p>
            )}
          </div>
        </SectionCard>
      </div>

      <SectionCard eyebrow="Your board" title="Listings you published">
        <div className="grid gap-4 lg:grid-cols-2">
          {myListings.length ? (
            myListings.map((listing) => (
              <div
                key={listing._id}
                className="rounded-[24px] border border-border bg-white/80 p-5"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge value={listing.kind} />
                  <StatusBadge value={listing.status} />
                  <StatusBadge value={listing.fundingSpeed} />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  {formatLabel(listing.category)}
                </p>
                <h3 className="mt-2 text-xl text-ink">{listing.title}</h3>
                <p className="mt-2 text-sm text-muted">{listing.purpose}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                    {formatCurrency(listing.amount)} at {listing.interestRate}% APR
                  </div>
                  <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                    {formatLabel(listing.repaymentMode)} / {listing.tenureMonths} months
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted">You have not published a listing yet.</p>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
