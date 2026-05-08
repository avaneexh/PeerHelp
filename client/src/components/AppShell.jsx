import {
  BadgeIndianRupee,
  BriefcaseBusiness,
  HandCoins,
  LayoutDashboard,
  LogOut
} from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { usePlatformStore } from "../store/usePlatformStore";

const navItems = [
  {
    label: "Dashboard",
    to: "/app/dashboard",
    icon: LayoutDashboard
  },
  {
    label: "Marketplace",
    to: "/app/marketplace",
    icon: HandCoins
  },
  {
    label: "Agreements",
    to: "/app/agreements",
    icon: BadgeIndianRupee
  },
  {
    label: "Profile",
    to: "/app/profile",
    icon: BriefcaseBusiness
  }
];

const titleMap = {
  "/app/dashboard": "Operations dashboard",
  "/app/marketplace": "Lend or borrow marketplace",
  "/app/agreements": "Loan agreements and repayments",
  "/app/profile": "Business profile"
};

export default function AppShell() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const resetWorkspace = usePlatformStore((state) => state.resetWorkspace);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    resetWorkspace();
    navigate("/");
  };

  return (
    <div className="mx-auto grid min-h-screen max-w-[1480px] gap-4 px-4 py-4 lg:grid-cols-[290px_minmax(0,1fr)]">
      <aside className="soft-panel flex h-fit flex-col gap-6 p-6 lg:sticky lg:top-4 lg:min-h-[calc(100vh-2rem)]">
        <div className="rounded-[28px] bg-hero-wash p-6 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
            Peer help
          </p>
          <h1 className="mt-3 text-4xl leading-tight">
            Better lending.
            <br />
            Stronger trust.
          </h1>
          <p className="mt-4 text-sm text-white/80">
            Manage borrower demand, lender supply, repayments, and profile readiness in one place.
          </p>
        </div>

        <div className="rounded-[24px] border border-border/70 bg-white/80 p-5">
          <p className="text-sm font-semibold text-muted">Signed in as</p>
          <h2 className="mt-2 text-xl font-extrabold text-ink">{user?.name}</h2>
          <p className="mt-2 text-sm text-muted">
            {user?.companyName || "Add your company details in Profile"}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="tag-chip">{user?.role || "hybrid"} operator</span>
            <span className="tag-chip">{user?.kycStatus || "pending"} KYC</span>
            {user?.city ? <span className="tag-chip">{user.city}</span> : null}
          </div>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    isActive
                      ? "bg-primary text-white shadow-card"
                      : "text-ink hover:bg-white/70"
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="secondary-button mt-auto w-full gap-2"
        >
          <LogOut size={16} />
          Logout
        </button>
      </aside>

      <main className="space-y-6 pb-8">
        <header className="soft-panel flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Business workspace
            </p>
            <h2 className="mt-3 text-3xl text-ink">
              {titleMap[location.pathname] || "Peer help"}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Keep your loan activity, repayment tracking, and marketplace decisions aligned from one dashboard.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/app/marketplace" className="secondary-button">
              New listing
            </Link>
            <Link to="/app/agreements" className="primary-button">
              View agreements
            </Link>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}
