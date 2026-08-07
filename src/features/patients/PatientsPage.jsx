import { useState } from "react";
import { UserPlus } from "lucide-react";
import AddButton from "../../components/ui/AddButton";
import PatientSearchInput from "../../components/ui/PatientSearchInput";

import AddPatientModal from "./components/AddPatientModal";
import PatientsTable from "./components/PatientsTable";

import { getPatients } from "../../api/patientApi";
import { useLanguage } from "../../context/LanguageContext";

const PatientsPage = () => {
  const { t } = useLanguage();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false);

  const loadPatients = async (searchTerm = search) => {
    setLoading(true);
    setError("");

    try {
      const data = await getPatients(searchTerm);
      setPatients(data);
    } catch (err) {
      setError(err.response?.data?.message || t("patients.failedLoad"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{t("common.patients")}</h1>
          <PatientSearchInput
            onResults={setPatients}
            onLoadingChange={setLoading}
            onErrorChange={setError}
            onSearchChange={setSearch}
            placeholder={t("patients.searchPlaceholder")}
            style={styles.searchRow}
          />
        </div>

        <AddButton
          label={t("patients.addPatient")}
          icon={<UserPlus size={18} />}
          onClick={() => setIsAddPatientOpen(true)}
        />

        {error && <p style={styles.error}>{error}</p>}

        <AddPatientModal
          isOpen={isAddPatientOpen}
          onClose={() => setIsAddPatientOpen(false)}
          onPatientCreated={loadPatients}
        />

        <div style={styles.card}>
          <h3>{t("patients.patientsList")}</h3>
          <PatientsTable patients={patients} loading={loading} />
        </div>
      </div>
    </div>
  );
};

const styles = {
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "16px",
    flexWrap: "wrap",
  },
  title: {
    margin: 0,
  },
  card: {
    width: "100%",
    background: "var(--surface)",
    padding: "20px",
    borderRadius: "8px",
    marginTop: "20px",
    border: "1px solid var(--border)",
    boxShadow: "none",
  },
  searchRow: {
    display: "flex",
    gap: "10px",
    marginTop: "16px",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "12px",
  },
  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid var(--border-strong)",
  },
  textarea: {
    width: "100%",
    marginTop: "12px",
    minHeight: "80px",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid var(--border-strong)",
  },
  button: {
    padding: "10px 16px",
    border: "none",
    borderRadius: "8px",
    background: "var(--primary)",
    color: "white",
    cursor: "pointer",
    marginTop: "12px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    textAlign: "left",
    borderBottom: "1px solid #e5e7eb",
    padding: "10px",
  },
  td: {
    borderBottom: "1px solid #f3f4f6",
    padding: "10px",
  },
  error: {
    color: "#b91c1c",
    width: "100%",
  },
  empty: {
    color: "var(--text-muted)",
    marginBottom: 0,
  },
};

export default PatientsPage;
