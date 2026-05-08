import { useEffect } from "react";
import SectionCard from "../components/SectionCard";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { usePlatformStore } from "../store/usePlatformStore";
import {
  formatCurrency,
  formatDate,
  formatLabel,
  formatPercent
} from "../utils/formatters";

export default function DashboardPage() {
  const fetchDashboard = usePlatformStore((state) => state.fetchDashboard);
  const summary = usePlatformStore((state) => state.summary);
  const loading = usePlatformStore((state) => state.loading);
  const error = usePlatformStore((state) => state.error);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Active agreements"
          value={summary?.metrics?.activeAgreements ?? 0}
          helper="Loans currently in repayment or active servicing."
        />
        <StatCard
          label="Open listings"
          value={summary?.metrics?.openListings ?? 0}
          helper="Borrow requests and lending offers waiting for a match."
        />
        <StatCard
          label="Outstanding capital"
          value={formatCurrency(summary?.metrics?.totalOutstanding)}
          helper="Balance still due across every active agreement."
        />
        <StatCard
          label="Lending exposure"
          value={formatCurrency(summary?.metrics?.lendingExposure)}
          helper="Remaining capital you expect back as a lender."
        />
        <StatCard
          label="Borrowing exposure"
          value={formatCurrency(summary?.metrics?.borrowingExposure)}
          helper="Amount still payable across the loans you have taken."
        />
        <StatCard
          label="Due in 30 days"
          value={summary?.metrics?.nextDueSoon ?? 0}
          helper="Active agreements with a payment milestone approaching soon."
        />
      </div>

      {error ? (
        <div className="rounded-[24px] border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.12fr_minmax(0,0.88fr)]">
        <SectionCard
          eyebrow="Business readiness"
          title="Trust, KYC, and operating posture"
          action={loading ? <span className="tag-chip">Refreshing...</span> : null}
        >
          <div className="grid gap-4 md:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-[24px] bg-highlight p-5">
              <p className="text-sm font-semibold text-muted">Profile completion</p>
              <p className="mt-3 text-4xl font-extrabold text-ink">
                {summary?.profileCompletion ?? 0}%
              </p>
              <div className="mt-5 h-3 rounded-full bg-white">
                <div
                  className="h-3 rounded-full bg-primary transition-all"
                  style={{ width: `${summary?.profileCompletion ?? 0}%` }}
                />
              </div>
              <p className="mt-4 text-sm text-muted">
                Complete business identity and settlement fields to improve lending trust.
              </p>
            </div>

            <div className="rounded-[24px] border border-border bg-white/80 p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-muted">Trust score</p>
                  <p className="mt-3 text-4xl font-extrabold text-primary">
                    {summary?.userSnapshot?.trustScore ?? 0}
                  </p>
                </div>
                <StatusBadge value={summary?.userSnapshot?.kycStatus || "pending"} />
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                  Role: {formatLabel(summary?.userSnapshot?.role)}
                </div>
                <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                  Risk: {formatLabel(summary?.userSnapshot?.riskAppetite)}
                </div>
                <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                  City: {summary?.userSnapshot?.city || "Not added"}
                </div>
                <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                  Lending capacity:{" "}
                  {formatCurrency(summary?.userSnapshot?.investmentCapacity)}
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard eyebrow="Marketplace pulse" title="How your pipeline is shaped">
          <div className="space-y-4">
            <div className="rounded-[24px] border border-border bg-white/80 p-5">
              <p className="text-sm font-semibold text-muted">Published borrow requests</p>
              <p className="mt-3 text-3xl font-extrabold text-ink">
                {summary?.marketplacePulse?.borrowingRequests ?? 0}
              </p>
            </div>
            <div className="rounded-[24px] border border-border bg-white/80 p-5">
              <p className="text-sm font-semibold text-muted">Published lending offers</p>
              <p className="mt-3 text-3xl font-extrabold text-ink">
                {summary?.marketplacePulse?.lendingOffers ?? 0}
              </p>
            </div>
            <div className="rounded-[24px] border border-border bg-white/80 p-5">
              <p className="text-sm font-semibold text-muted">Urgent open listings</p>
              <p className="mt-3 text-3xl font-extrabold text-ink">
                {summary?.marketplacePulse?.urgentOpenListings ?? 0}
              </p>
            </div>
            <div className="rounded-[24px] bg-highlight p-5">
              <p className="text-sm font-semibold text-muted">Collected repayments</p>
              <p className="mt-3 text-3xl font-extrabold text-primary">
                {formatCurrency(summary?.metrics?.totalRepaid)}
              </p>
              <p className="mt-3 text-sm text-muted">
                Total repayments already recorded across active and closed agreements.
              </p>
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard eyebrow="Agreements" title="Recent loan activity">
          <div className="space-y-4">
            {summary?.recentAgreements?.length ? (
              summary.recentAgreements.map((agreement) => (
                <div
                  key={agreement._id}
                  className="rounded-[22px] border border-border bg-white/80 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-muted">
                        {agreement.borrower?.companyName || agreement.borrower?.name} to{" "}
                        {agreement.lender?.companyName || agreement.lender?.name}
                      </p>
                      <h3 className="mt-2 text-xl text-ink">
                        {formatCurrency(agreement.principal)}
                      </h3>
                    </div>
                    <StatusBadge value={agreement.status} />
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Return
                      </p>
                      <p className="mt-2 text-sm text-ink">
                        {formatCurrency(agreement.expectedReturn)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Paid
                      </p>
                      <p className="mt-2 text-sm text-ink">
                        {formatCurrency(agreement.totalPaid)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Avg installment
                      </p>
                      <p className="mt-2 text-sm text-ink">
                        {formatCurrency(agreement.estimatedInstallment)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted">
                No agreements yet. Match a marketplace listing to activate one.
              </p>
            )}
          </div>
        </SectionCard>

        <SectionCard eyebrow="Listings" title="Your latest marketplace activity">
          <div className="space-y-4">
            {summary?.recentListings?.length ? (
              summary.recentListings.map((listing) => (
                <div
                  key={listing._id}
                  className="rounded-[22px] border border-border bg-white/80 p-4"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <StatusBadge value={listing.kind} />
                    <StatusBadge value={listing.status} />
                    <StatusBadge value={listing.riskBand} />
                  </div>
                  <h3 className="mt-4 text-xl text-ink">{listing.title}</h3>
                  <p className="mt-2 text-sm text-muted">{listing.purpose}</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      {formatCurrency(listing.amount)} at {formatPercent(listing.interestRate)}
                    </div>
                    <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      {formatLabel(listing.category)} / {listing.tenureMonths} months
                    </div>
                    <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      Target close: {formatDate(listing.targetCloseDate)}
                    </div>
                    <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      Funding speed: {formatLabel(listing.fundingSpeed)}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted">
                No listings yet. Add a lending offer or borrower request in Marketplace.
              </p>
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
