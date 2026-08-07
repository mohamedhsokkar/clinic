import { useEffect, useMemo, useState } from "react";
import { Bell, Menu, UserCircle } from "lucide-react";
import { useLocation, useMatches, useNavigate } from "react-router-dom";

import { getVisits } from "../../api/visitApi";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return {
    from: start.toISOString(),
    to: end.toISOString(),
  };
};

const isPendingDoctorReview = (visit) => {
  return visit.status === "paid" && !visit.medicalCompleted;
};

const DashboardHeader = ({ onMenuClick }) => {
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const matches = useMatches();
  const navigate = useNavigate();

  const [pendingTodayCount, setPendingTodayCount] = useState(0);
  const clinicName = user?.isSuperAdmin
    ? t("common.clinic")
    : user?.clinic?.name || t("common.clinic");

  const currentPage = useMemo(() => {
    const matchWithTitle = [...matches]
      .reverse()
      .find((match) => match.handle?.titleKey || match.handle?.title);

    return {
      title: matchWithTitle?.handle?.titleKey
        ? t(matchWithTitle.handle.titleKey)
        : matchWithTitle?.handle?.title || t("common.dashboard"),
      subtitle: matchWithTitle?.handle?.subtitle || "",
    };
  }, [matches, t]);

  useEffect(() => {
    let ignore = false;

    const loadPendingVisits = async () => {
      try {
        const todayRange = getTodayRange();
        const visits = await getVisits({
          from: todayRange.from,
          to: todayRange.to,
          status: "paid",
        });

        if (!ignore) {
          setPendingTodayCount(visits.filter(isPendingDoctorReview).length);
        }
      } catch {
        if (!ignore) {
          setPendingTodayCount(0);
        }
      }
    };

    loadPendingVisits();

    return () => {
      ignore = true;
    };
  }, [location.pathname]);

  return (
    <header className="dashboard-header">
      <button
        type="button"
        className="dashboard-menu-button"
        onClick={onMenuClick}
        aria-label={t("layout.openNavigation")}
      >
        <Menu size={22} />
      </button>

      <div className="dashboard-header-title-group">
        <p style={styles.pageLabel}>
          {clinicName} / {currentPage.title}
        </p>
        <h3 style={styles.welcome}>{t("layout.welcome", { name: user?.name || "" })}</h3>
        <p style={styles.role}>
          {user?.isSuperAdmin ? t("common.superAdmin") : user?.role}
          {currentPage.subtitle ? ` - ${currentPage.subtitle}` : ""}
        </p>
      </div>

      <div className="dashboard-header-actions">
        <button
          type="button"
          className="dashboard-language-button"
          onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
          title={t("common.language")}
          aria-label={t("common.language")}
        >
          {language === "ar" ? "EN" : "ع"}
        </button>

        <button
          type="button"
          className="dashboard-notification-button"
          onClick={() => navigate("/profile")}
          title={t("layout.editProfile")}
          aria-label={t("layout.editProfile")}
        >
          <UserCircle size={21} />
        </button>

        <button
          type="button"
          className="dashboard-notification-button"
          onClick={() => navigate("/visits")}
          title={t("layout.pendingDoctorReviewTitle")}
          aria-label={t("layout.pendingDoctorReviewLabel", {
            count: pendingTodayCount,
          })}
        >
          <Bell size={20} />
          {pendingTodayCount > 0 && (
            <span style={styles.badge}>
              {pendingTodayCount > 99 ? "99+" : pendingTodayCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};

const styles = {
  pageLabel: {
    margin: "0 0 4px",
    color: "var(--primary)",
    fontSize: "13px",
    fontWeight: 600,
  },
  welcome: {
    margin: 0,
    fontSize: "22px",
    fontWeight: 500,
    color: "var(--text-h)",
  },
  role: {
    margin: "4px 0 0",
    color: "var(--text-muted)",
    textTransform: "capitalize",
    fontSize: "13px",
  },
  badge: {
    position: "absolute",
    top: "-6px",
    insetInlineEnd: "-6px",
    minWidth: "20px",
    height: "20px",
    padding: "0 5px",
    borderRadius: "999px",
    background: "var(--danger)",
    color: "white",
    fontSize: "12px",
    fontWeight: 700,
    lineHeight: "20px",
    boxSizing: "border-box",
  },
};

export default DashboardHeader;
