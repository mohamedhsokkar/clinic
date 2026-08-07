import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserRound,
  CalendarDays,
  Wallet,
  Building2,
  LogOut,
  CalendarCheck,
  X
} from "lucide-react";
import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import DashboardHeader from "../components/layout/DashboardHeader";

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const links = [
    {
      labelKey: "common.dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
      show: user?.role === "admin" || user?.isSuperAdmin,
    },
    {
      labelKey: "common.patients",
      path: "/patients",
      icon: UserRound,
      show: true,
    },
    {
      labelKey: "common.visitsToday",
      path: "/visits",
      icon: CalendarDays,
      show: true,
    },
    {
      labelKey: "common.booking",
      path: "/booking",
      icon: CalendarCheck,
      show: true,
    },
    {
      labelKey: "common.expenses",
      path: "/expenses",
      icon: Wallet,
      show: user?.role === "admin" || user?.isSuperAdmin,
    },
    {
      labelKey: "common.users",
      path: "/users",
      icon: Users,
      show: user?.role === "admin" || user?.isSuperAdmin,
    },
    {
      labelKey: "common.clinic",
      path: "/clinic",
      icon: Building2,
      show: user?.role === "admin" && !user?.isSuperAdmin,
    },
    {
      labelKey: "common.clinics",
      path: "/clinics",
      icon: Building2,
      show: user?.isSuperAdmin,
    },
  ];
  const clinicName = user?.isSuperAdmin
    ? t("common.clinic")
    : user?.clinic?.name || t("common.clinic");

  return (
    <div className="dashboard-shell">
      {isSidebarOpen && (
        <button
          type="button"
          className="dashboard-sidebar-backdrop"
          aria-label={t("layout.closeNavigation")}
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={`dashboard-sidebar${isSidebarOpen ? " is-open" : ""}`}
        aria-label={t("layout.openNavigation")}
      >
        <div>
          <div className="dashboard-sidebar-header">
            <div className="dashboard-logo">
              <span className="dashboard-logo-mark">C+</span>
              <h2>{clinicName}</h2>
            </div>
            <button
              type="button"
              className="dashboard-sidebar-close"
              aria-label={t("layout.closeNavigation")}
              onClick={() => setIsSidebarOpen(false)}
            >
              <X size={20} />
            </button>
          </div>

          <nav className="dashboard-nav">
            {links
              .filter((link) => link.show)
              .map((link) => {
                const Icon = link.icon;

                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={({ isActive }) =>
                      `dashboard-nav-link${isActive ? " is-active" : ""}`
                    }
                    onClick={() => setIsSidebarOpen(false)}
                  >
                    <Icon size={18} />
                    {t(link.labelKey)}
                  </NavLink>
                );
              })}
          </nav>
        </div>

        <button onClick={handleLogout} className="dashboard-logout-button">
          <LogOut size={18} />
          {t("common.logout")}
        </button>
      </aside>

      <main className="dashboard-main">
        <DashboardHeader onMenuClick={() => setIsSidebarOpen(true)} />

        <section className="dashboard-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default DashboardLayout;
