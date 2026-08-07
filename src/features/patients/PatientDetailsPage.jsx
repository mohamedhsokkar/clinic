import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { deletePatient, getPatientById } from "../../api/patientApi";
import { getVisits } from "../../api/visitApi";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/ui/Button";
import EditPatientModal from "./components/EditPatientModal";
import PatientVisitsTable from "./components/PatientVisitsTable";

const PatientDetailsPage = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [patient, setPatient] = useState(null);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditPatientOpen, setIsEditPatientOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const canManagePatient = user?.role === "admin" || user?.isSuperAdmin;

  useEffect(() => {
    let isCurrent = true;

    const loadPatientData = async () => {
      setLoading(true);
      setError("");

      try {
        const [patientData, visitsData] = await Promise.all([
          getPatientById(patientId),
          getVisits({ patientId }),
        ]);

        if (!isCurrent) return;

        setPatient(patientData);
        setVisits(visitsData);
      } catch (err) {
        if (!isCurrent) return;

        setError(err.response?.data?.message || "Failed to load patient details");
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    void loadPatientData();

    return () => {
      isCurrent = false;
    };
  }, [patientId]);

  if (loading) return <p>Loading patient details...</p>;
  if (error && !patient) return <p style={{ color: "#b91c1c" }}>{error}</p>;
  if (!patient) return <p>Patient not found.</p>;

  const totalPaid = visits.reduce(
    (sum, visit) => sum + Number(visit.paidAmount || 0),
    0
  );

  const totalRequired = visits.reduce(
    (sum, visit) => sum + Number(visit.price || 0),
    0
  );

  const handleDeletePatient = async () => {
    const confirmed = window.confirm(
      "Delete this patient? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");

    try {
      await deletePatient(patient._id);
      navigate("/patients");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete patient");
      setDeleting(false);
    }
  };

  return (
    <div>
      <button onClick={() => navigate("/patients")} style={styles.backButton}>
        Back to Patients
      </button>

      {error && <p style={styles.error}>{error}</p>}

      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{patient.name}</h1>
          <p style={styles.subtitle}>{patient.phone}</p>
        </div>

        {canManagePatient && (
          <div style={styles.actions}>
            <Button onClick={() => setIsEditPatientOpen(true)}>Edit</Button>
            <Button variant="danger" onClick={handleDeletePatient} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        )}
      </div>

      {isEditPatientOpen && (
        <EditPatientModal
          key={patient._id}
          isOpen={isEditPatientOpen}
          patient={patient}
          onClose={() => setIsEditPatientOpen(false)}
          onPatientUpdated={setPatient}
        />
      )}

      <div style={styles.grid}>
        <InfoCard title="Gender" value={patient.gender || "-"} />
        <InfoCard title="Occupation" value={patient.occupation || "-"} />
        <InfoCard title="Total Visits" value={visits.length} />
        <InfoCard title="Total Paid" value={totalPaid} />
      </div>

      <div style={styles.card}>
        <h3>Patient Information</h3>
        <p><strong>Address:</strong> {patient.address || "-"}</p>
        <p><strong>Chronic Diseases:</strong> {patient.chronicDiseases?.length ? patient.chronicDiseases.join(", ") : "-"}</p>
        <p><strong>How did you hear about us:</strong> {patient.howDidYouHearAboutUs || "-"}</p>
        <p><strong>Notes:</strong> {patient.notes || "-"}</p>
      </div>

      <div style={styles.card}>
        <h3>Visit History</h3>
        <PatientVisitsTable visits={visits} />
      </div>
    </div>
  );
};

const InfoCard = ({ title, value }) => {
  return (
    <div style={styles.infoCard}>
      <p style={styles.infoTitle}>{title}</p>
      <h2 style={styles.infoValue}>{value}</h2>
    </div>
  );
};

const styles = {
  backButton: {
    border: "none",
    background: "#e5e7eb",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    marginBottom: "16px",
  },
  header: {
    background: "white",
    padding: "20px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "16px",
    flexWrap: "wrap",
  },
  actions: {
    display: "flex",
    gap: "10px",
  },
  title: { margin: 0 },
  subtitle: { margin: "6px 0 0", color: "#6b7280" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "14px",
    marginTop: "18px",
  },
  infoCard: {
    background: "white",
    padding: "16px",
    borderRadius: "14px",
  },
  infoTitle: { margin: 0, color: "#6b7280" },
  infoValue: { margin: "8px 0 0" },
  card: {
    background: "white",
    padding: "20px",
    borderRadius: "14px",
    marginTop: "20px",
  },
  error: {
    color: "#b91c1c",
  },
};

export default PatientDetailsPage;
