import { useEffect, useState } from "react";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";
import { useAuthStore } from "../store/useAuthStore";
import { usePlatformStore } from "../store/usePlatformStore";
import { formatCurrency, formatDate, formatLabel } from "../utils/formatters";

const defaultDraft = {
  amount: "",
  method: "bank-transfer",
  note: ""
};

export default function AgreementsPage() {
  const user = useAuthStore((state) => state.user);
  const agreements = usePlatformStore((state) => state.agreements);
  const fetchAgreements = usePlatformStore((state) => state.fetchAgreements);
  const addRepayment = usePlatformStore((state) => state.addRepayment);
  const loading = usePlatformStore((state) => state.loading);
  const error = usePlatformStore((state) => state.error);
  const [drafts, setDrafts] = useState({});

  useEffect(() => {
    fetchAgreements();
  }, [fetchAgreements]);

  const updateDraft = (agreementId, field, value) => {
    setDrafts((current) => ({
      ...current,
      [agreementId]: {
        ...(current[agreementId] || defaultDraft),
        [field]: value
      }
    }));
  };

  const submitRepayment = async (agreementId) => {
    const draft = drafts[agreementId] || defaultDraft;

    if (!draft.amount) {
      return;
    }

    const success = await addRepayment(agreementId, {
      ...draft,
      amount: Number(draft.amount)
    });

    if (success) {
      setDrafts((current) => ({
        ...current,
        [agreementId]: defaultDraft
      }));
    }
  };

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-[24px] border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <SectionCard
        eyebrow="Active book"
        title="Agreements and repayment entries"
        action={loading ? <span className="tag-chip">Refreshing...</span> : null}
      >
        <div className="space-y-5">
          {agreements.length ? (
            agreements.map((agreement) => {
              const isLender = agreement.lender?._id === user?._id;
              const counterparty = isLender ? agreement.borrower : agreement.lender;
              const draft = drafts[agreement._id] || defaultDraft;
              const isClosed = agreement.status === "closed";

              return (
                <div
                  key={agreement._id}
                  className="rounded-[28px] border border-border bg-white/80 p-6 shadow-card"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <StatusBadge value={agreement.status} />
                        <span className="tag-chip">
                          {isLender ? "You are lending" : "You are borrowing"}
                        </span>
                        <StatusBadge value={agreement.repaymentMode} />
                      </div>
                      <h3 className="mt-4 text-2xl text-ink">
                        {formatCurrency(agreement.principal)}
                      </h3>
                      <p className="mt-2 text-sm text-muted">
                        Counterparty: {counterparty?.companyName || counterparty?.name}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        Purpose: {agreement.purpose || "Loan servicing"}
                      </p>
                    </div>

                    <div className="rounded-[24px] bg-highlight p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Next payment
                      </p>
                      <p className="mt-2 text-lg font-bold text-ink">
                        {formatDate(agreement.nextPaymentDate)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Expected return
                      </p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {formatCurrency(agreement.expectedReturn)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Paid so far
                      </p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {formatCurrency(agreement.totalPaid)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Remaining
                      </p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {formatCurrency(agreement.remainingBalance)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Avg installment
                      </p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {formatCurrency(agreement.estimatedInstallment)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-4">
                    <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      Category: {formatLabel(agreement.category)}
                    </div>
                    <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      Cycle: {formatLabel(agreement.repaymentFrequency)}
                    </div>
                    <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      Closes: {formatDate(agreement.closingDate)}
                    </div>
                    <div className="rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
                      Late fee: {agreement.lateFeeRate || 0}% if overdue
                    </div>
                  </div>

                  {agreement.collateral ? (
                    <p className="mt-4 rounded-2xl border border-border bg-white px-4 py-3 text-sm text-muted">
                      Collateral / comfort: {agreement.collateral}
                    </p>
                  ) : null}

                  <div className="mt-6 grid gap-5 rounded-[24px] border border-border bg-canvas/70 p-4 lg:grid-cols-[1fr_1fr_1.3fr_auto]">
                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold text-ink">
                        Repayment amount
                      </span>
                      <input
                        type="number"
                        min="1"
                        value={draft.amount}
                        onChange={(event) =>
                          updateDraft(agreement._id, "amount", event.target.value)
                        }
                        placeholder="5000"
                        disabled={isClosed}
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold text-ink">Method</span>
                      <select
                        value={draft.method}
                        onChange={(event) =>
                          updateDraft(agreement._id, "method", event.target.value)
                        }
                        disabled={isClosed}
                      >
                        <option value="bank-transfer">Bank transfer</option>
                        <option value="upi">UPI</option>
                        <option value="cash">Cash</option>
                        <option value="card">Card</option>
                        <option value="other">Other</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold text-ink">Note</span>
                      <input
                        value={draft.note}
                        onChange={(event) =>
                          updateDraft(agreement._id, "note", event.target.value)
                        }
                        placeholder="May installment received"
                        disabled={isClosed}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => submitRepayment(agreement._id)}
                      className="primary-button self-end"
                      disabled={loading || isClosed}
                    >
                      {isClosed ? "Settled" : "Add entry"}
                    </button>
                  </div>

                  <div className="mt-6">
                    <p className="text-sm font-semibold text-ink">Repayment history</p>
                    <div className="mt-3 space-y-3">
                      {agreement.repayments?.length ? (
                        agreement.repayments.map((repayment, index) => (
                          <div
                            key={`${agreement._id}-${index}`}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white px-4 py-3 text-sm"
                          >
                            <div>
                              <p className="font-semibold text-ink">
                                {formatCurrency(repayment.amount)}
                              </p>
                              <p className="text-muted">
                                {formatLabel(repayment.method)} / {formatDate(repayment.paidOn)}
                              </p>
                            </div>
                            <p className="text-muted">{repayment.note || "No note"}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted">No repayment entries added yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-muted">
              No agreements created yet. Match an open listing to create one.
            </p>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
