import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FilePlus } from "lucide-react";

import { getVisits } from "../../api/visitApi";
import { getPatients } from "../../api/patientApi";
import { useAuth } from "../../context/AuthContext";

import AddButton from "../../components/ui/AddButton";
import AddVisitModal from "./components/AddVisitModal";
import VisitsTable from "./components/VisitsTable";
import { useLanguage } from "../../context/LanguageContext";

const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setHours(23, 59, 59, 999);

  return {
    from: start.toISOString(),
    to: end.toISOString(),
  };
};

const formatDateTimeLocal = (date) => {
  const pad = (value) => String(value).padStart(2, "0");

  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("-") + `T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const sortVisitsByTime = (visits) => {
  return [...visits].sort(
    (firstVisit, secondVisit) =>
      new Date(firstVisit.visitDate).getTime() -
      new Date(secondVisit.visitDate).getTime()
  );
};

const VisitsPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [visits, setVisits] = useState([]);
  const [patients, setPatients] = useState([]);
  const [isAddVisitOpen, setIsAddVisitOpen] = useState(false);
  const [selectedVisitDate, setSelectedVisitDate] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const canCreateVisit =
    user?.role === "admin" || user?.role === "receptionist" || user?.isSuperAdmin;

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const todayRange = getTodayRange();
      const [visitsData, patientsData] = await Promise.all([
        getVisits(todayRange),
        getPatients(),
      ]);

      setVisits(Array.isArray(visitsData) ? visitsData : []);
      setPatients(Array.isArray(patientsData) ? patientsData : []);
    } catch (err) {
      setError(err.response?.data?.message || t("visits.failedLoad"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(loadData);
  }, []);

  const paidVisits = sortVisitsByTime(
    visits.filter((visit) => visit.status === "paid")
  );
  const bookedVisits = sortVisitsByTime(
    visits.filter((visit) => visit.status === "booked")
  );
  const doneVisits = sortVisitsByTime(
    visits.filter((visit) => visit.status === "done")
  );
  const cancelledVisits = sortVisitsByTime(
    visits.filter((visit) => visit.status === "cancelled")
  );
  const activeQueueVisits = [...paidVisits, ...bookedVisits];
  const closedVisits = [...doneVisits, ...cancelledVisits];
  const openVisitDetails = (visit) => navigate(`/visits/${visit._id}`);
  const openAddVisitModal = () => {
    setSelectedVisitDate(formatDateTimeLocal(new Date()));
    setIsAddVisitOpen(true);
  };

  return (
    <div>
      <div style={styles.header}>
        <h1>{t("common.visitsToday")}</h1>

        {canCreateVisit && (
          <AddButton
            label={t("visits.addVisit")}
            icon={<FilePlus size={18} />}
            onClick={openAddVisitModal}
          />
        )}
      </div>

      {error && <p style={styles.error}>{error}</p>}

      <div style={styles.card}>
        <section>
          <h3 style={styles.groupTitle}>{t("visits.paidVisits")}</h3>
          <VisitsTable
            visits={activeQueueVisits}
            loading={loading}
            emptyMessage={t("visits.noActiveVisits")}
            onVisitClick={openVisitDetails}
          />
        </section>

        <section style={styles.doneGroup}>
          <h3 style={styles.groupTitle}>{t("visits.doneVisits")}</h3>
          <VisitsTable
            visits={closedVisits}
            loading={loading}
            emptyMessage={t("visits.noClosedVisits")}
            onVisitClick={openVisitDetails}
          />
        </section>
      </div>

      <AddVisitModal
        isOpen={isAddVisitOpen}
        onClose={() => setIsAddVisitOpen(false)}
        patients={patients}
        initialVisitDate={selectedVisitDate}
        onVisitCreated={loadData}
      />
    </div>
  );
};

const styles = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
    flexWrap: "wrap",
  },
  card: {
    background: "var(--surface)",
    padding: "20px",
    borderRadius: "8px",
    marginTop: "20px",
    border: "1px solid var(--border)",
    boxShadow: "none",
  },
  groupTitle: {
    margin: "0 0 12px",
    fontWeight: 500,
  },
  doneGroup: {
    marginTop: "28px",
    paddingTop: "20px",
    borderTop: "1px solid var(--border)",
  },
  error: {
    color: "#b91c1c",
  },
};

export default VisitsPage;
