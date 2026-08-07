import { useEffect, useState } from "react";
import { CalendarDays, TrendingUp, Users, Wallet } from "lucide-react";
import { getDashboardReport } from "../../api/reportApi";
import ChartCard from "../../components/charts/ChartCard";
import { getMonthlyRevenueByVisitType } from "../../api/reportApi";
import MonthlyRevenueByVisitTypeChart from "../../components/charts/MonthlyRevenueByVisitTypeChart";
import NewPatientsBySourceChart from "../../components/charts/NewPatientsBySourceChart";
import TopPatientsChart from "../../components/charts/TopPatientsChart";
import { useLanguage } from "../../context/LanguageContext";

const DashboardPage = () => {
  const { t, formatNumber, formatMoney } = useLanguage();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [dashboardData, monthlyRevenueData] = await Promise.all([
          getDashboardReport(),
          getMonthlyRevenueByVisitType(),
        ]);

        setReport(dashboardData);
        setMonthlyRevenue(monthlyRevenueData);

    } catch (err) {
        setError(err.response?.data?.message || t("dashboard.failedLoad"));
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [t]);

  if (loading) return <p>{t("common.loading")}</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  const summary = report?.summary || {};
  const currentMonth = report?.currentMonth || summary;
  const previousMonth = report?.previousMonth || {};
  const today = report?.today || {};

  const todayCards = [
    {
      title: t("common.visitsToday"),
      value: formatNumber(today.totalVisits),
      //note: `${formatNumber(today.totalRemaining)} LE remaining`,
      icon: CalendarDays,
      iconBg: "var(--secondary-soft)",
      iconColor: "var(--secondary)",
    },
    {
      title: t("dashboard.todaysIncome"),
      value: formatMoney(today.totalRevenue),
      //note: `${formatMoney(today.totalExpectedRevenue)} expected`,
      icon: Wallet,
      iconBg: "var(--primary-soft)",
      iconColor: "var(--primary)",
    },
  ];

  const cards = [
    {
      title: t("dashboard.visits"),
      value: formatNumber(currentMonth.totalVisits),
      note: t("dashboard.lastMonth", { value: formatNumber(previousMonth.totalVisits) }),
      icon: CalendarDays,
      iconBg: "var(--primary-soft)",
      iconColor: "var(--primary)",
    },
    {
      title: t("dashboard.revenue"),
      value: formatMoney(currentMonth.totalRevenue),
      note: t("dashboard.lastMonth", { value: formatMoney(previousMonth.totalRevenue) }),
      icon: TrendingUp,
      iconBg: "var(--warning-soft)",
      iconColor: "var(--warning)",
    },
    {
      title: t("dashboard.expenses"),
      value: formatMoney(currentMonth.totalExpenses),
      note: t("dashboard.lastMonth", { value: formatMoney(previousMonth.totalExpenses) }),
      icon: Wallet,
      iconBg: "var(--danger-soft)",
      iconColor: "var(--danger)",
    },
    {
      title: t("dashboard.profit"),
      value: formatMoney(currentMonth.profit),
      note: t("dashboard.lastMonth", { value: formatMoney(previousMonth.profit) }),
      icon: TrendingUp,
      iconBg: "var(--secondary-soft)",
      iconColor: "var(--secondary)",
    },
    {
      title: t("dashboard.newPatients"),
      value: formatNumber(currentMonth.patientsCount),
      note: t("dashboard.lastMonth", { value: formatNumber(previousMonth.patientsCount) }),
      icon: Users,
      iconBg: "var(--primary-soft)",
      iconColor: "var(--primary)",
    },
  ];

  

  return (
    <div>
      <h1>{t("common.dashboard")}</h1>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>{t("dashboard.todayInfo")}</h2>
        <div style={styles.todayGrid}>
          {todayCards.map((card) => (
            <Card key={card.title} {...card} />
          ))}
        </div>
      </section>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>{t("dashboard.thisMonth")}</h2>
        <div style={styles.grid}>
          {cards.map((card) => (
            <Card key={card.title} {...card} />
          ))}
          {/*
        <Card title="Doctors" value={summary.doctorsCount} />
        <Card title="Receptionists" value={summary.receptionistsCount} />
        */}


        </div>
      </section>




      {/*
        <div style={styles.grid}>
          <ChartCard title="Visits by type">
            <VisitsByTypeChart data={report?.visitsByType || []} />
          </ChartCard>

          <ChartCard title="Expenses by Category">
            <ExpensesByCategoryChart data={report?.expensesByCategory || []} />
          </ChartCard>
        </div>
      */}


      <div style={styles.grid}>
        <ChartCard>
          <MonthlyRevenueByVisitTypeChart data={monthlyRevenue} />
        </ChartCard>
      </div>

      <div style={styles.chartsGrid}>
        <ChartCard>
          <NewPatientsBySourceChart data={monthlyRevenue} />
        </ChartCard>
        <ChartCard>
          <TopPatientsChart data={monthlyRevenue} />
        </ChartCard>
      </div>

    </div >
  );
};

const Card = ({ title, value, note, icon: Icon, iconBg, iconColor }) => {
  return (
    <div style={styles.card}>
      <div>
        <p style={styles.cardTitle}>{title}</p>
        <h2 style={styles.cardValue}>{value ?? 0}</h2>
        {note && <p style={styles.cardNote}>{note}</p>}
      </div>
      <div style={{ ...styles.iconTile, background: iconBg }}>
        <Icon size={20} color={iconColor} />
      </div>
    </div>
  );
};

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    marginTop: "20px",
  },
  todayGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "16px",
    marginTop: "12px",
  },
  chartsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 520px), 1fr))",
    gap: "16px",
  },
  section: {
    marginTop: "24px",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 600,
    color: "var(--text-h)",
  },
  card: {
    background: "var(--surface)",
    minHeight: "126px",
    padding: "24px 26px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "16px",
  },
  cardTitle: {
    margin: 0,
    color: "var(--text-muted)",
    fontSize: "13px",
  },
  cardValue: {
    margin: "10px 0 0",
    fontSize: "28px",
    fontWeight: 500,
    color: "var(--text-h)",
  },
  cardNote: {
    margin: "8px 0 0",
    color: "var(--secondary)",
    fontSize: "13px",
  },
  iconTile: {
    width: "42px",
    height: "42px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
};

export default DashboardPage;
