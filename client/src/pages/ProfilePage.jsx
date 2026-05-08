import { useEffect, useState } from "react";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";
import { useAuthStore } from "../store/useAuthStore";
import { formatCurrency } from "../utils/formatters";

const createFormFromUser = (user) => ({
  name: user?.name || "",
  role: user?.role || "hybrid",
  city: user?.city || "",
  occupation: user?.occupation || "",
  monthlyIncome: user?.monthlyIncome || 0,
  investmentCapacity: user?.investmentCapacity || 0,
  riskAppetite: user?.riskAppetite || "balanced",
  kycStatus: user?.kycStatus || "pending",
  companyName: user?.companyName || "",
  companyEmail: user?.companyEmail || "",
  companyAddress: user?.companyAddress || "",
  companyPhone: user?.companyPhone || "",
  companyTaxId: user?.companyTaxId || "",
  bankAccountName: user?.bankAccountName || "",
  bankAccountNumber: user?.bankAccountNumber || "",
  bankIfsc: user?.bankIfsc || ""
});

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const authLoading = useAuthStore((state) => state.authLoading);
  const authError = useAuthStore((state) => state.authError);
  const [form, setForm] = useState(createFormFromUser(user));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(createFormFromUser(user));
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setSaved(false);
    setForm((current) => ({
      ...current,
      [name]: ["monthlyIncome", "investmentCapacity"].includes(name) ? Number(value) : value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await updateProfile(form);
    setSaved(true);
  };

  return (
    <div className="space-y-6">
      {authError ? (
        <div className="rounded-[24px] border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {authError}
        </div>
      ) : null}
      {saved ? (
        <div className="rounded-[24px] border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">
          Profile saved. Your new loan listings and agreement views will now use the latest readiness data.
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[0.85fr_minmax(0,1.15fr)]">
        <SectionCard eyebrow="Readiness" title="Operating snapshot">
          <div className="space-y-4">
            <div className="rounded-[24px] bg-highlight p-5">
              <p className="text-sm font-semibold text-muted">KYC status</p>
              <div className="mt-3 flex items-center gap-3">
                <StatusBadge value={form.kycStatus} />
                <span className="text-sm text-muted">
                  Keep this current to reflect whether you are ready to lend or borrow.
                </span>
              </div>
            </div>

            <div className="rounded-[24px] border border-border bg-white/80 p-5">
              <p className="text-sm font-semibold text-muted">Role and appetite</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <StatusBadge value={form.role} />
                <StatusBadge value={form.riskAppetite} />
              </div>
              <p className="mt-4 text-sm text-muted">
                City: {form.city || "Not added"}
              </p>
              <p className="mt-2 text-sm text-muted">
                Occupation: {form.occupation || "Not added"}
              </p>
              <p className="mt-2 text-sm text-muted">
                Monthly income: {formatCurrency(form.monthlyIncome)}
              </p>
              <p className="mt-2 text-sm text-muted">
                Lending capacity: {formatCurrency(form.investmentCapacity)}
              </p>
            </div>
          </div>
        </SectionCard>

        <form onSubmit={handleSubmit} className="space-y-6">
          <SectionCard eyebrow="Identity" title="Business and operator details">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Operator name</span>
                <input name="name" value={form.name} onChange={handleChange} required />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Operating role</span>
                <select name="role" value={form.role} onChange={handleChange}>
                  <option value="hybrid">Hybrid operator</option>
                  <option value="lender">Lender only</option>
                  <option value="borrower">Borrower only</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">City</span>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Jaipur"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Occupation</span>
                <input
                  name="occupation"
                  value={form.occupation}
                  onChange={handleChange}
                  placeholder="Retail operator, consultant, founder"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">KYC stage</span>
                <select name="kycStatus" value={form.kycStatus} onChange={handleChange}>
                  <option value="pending">Pending</option>
                  <option value="in-review">In review</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Risk appetite</span>
                <select
                  name="riskAppetite"
                  value={form.riskAppetite}
                  onChange={handleChange}
                >
                  <option value="conservative">Conservative</option>
                  <option value="balanced">Balanced</option>
                  <option value="aggressive">Aggressive</option>
                </select>
              </label>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Company name</span>
                <input
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="Peer help Capital LLP"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Business email</span>
                <input
                  type="email"
                  name="companyEmail"
                  value={form.companyEmail}
                  onChange={handleChange}
                  placeholder="contact@company.com"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Phone</span>
                <input
                  name="companyPhone"
                  value={form.companyPhone}
                  onChange={handleChange}
                  placeholder="+91 98xxxxxx"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Tax ID</span>
                <input
                  name="companyTaxId"
                  value={form.companyTaxId}
                  onChange={handleChange}
                  placeholder="GST / PAN / CIN"
                />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="mb-2 block text-sm font-semibold text-ink">Address</span>
              <textarea
                name="companyAddress"
                value={form.companyAddress}
                onChange={handleChange}
                placeholder="Registered office or business address"
              />
            </label>
          </SectionCard>

          <SectionCard eyebrow="Finance profile" title="Borrowing and lending readiness">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Monthly income</span>
                <input
                  type="number"
                  min="0"
                  name="monthlyIncome"
                  value={form.monthlyIncome}
                  onChange={handleChange}
                  placeholder="250000"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">
                  Capital available to lend
                </span>
                <input
                  type="number"
                  min="0"
                  name="investmentCapacity"
                  value={form.investmentCapacity}
                  onChange={handleChange}
                  placeholder="500000"
                />
              </label>
            </div>

            <p className="mt-4 rounded-2xl bg-highlight px-4 py-3 text-sm text-muted">
              This information helps the platform show stronger trust and readiness signals across
              borrower and lender workflows.
            </p>
          </SectionCard>

          <SectionCard eyebrow="Settlements" title="Repayment settlement details">
            <div className="grid gap-4 md:grid-cols-3">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Account name</span>
                <input
                  name="bankAccountName"
                  value={form.bankAccountName}
                  onChange={handleChange}
                  placeholder="Peer help Capital LLP"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Account number</span>
                <input
                  name="bankAccountNumber"
                  value={form.bankAccountNumber}
                  onChange={handleChange}
                  placeholder="1234567890"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">IFSC / routing</span>
                <input
                  name="bankIfsc"
                  value={form.bankIfsc}
                  onChange={handleChange}
                  placeholder="HDFC0001234"
                />
              </label>
            </div>

          </SectionCard>

          <button type="submit" className="primary-button" disabled={authLoading}>
            Save profile
          </button>
        </form>
      </div>
    </div>
  );
}
