import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Edit3, Plus, Trash2 } from "lucide-react";

import { cancelVisit, getVisitById, updateVisitMedical } from "../../api/visitApi";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import Button from "../../components/ui/Button";

const emptyMedicine = {
  name: "",
  dose: "",
  duration: "",
  instructions: "",
};

const getMedicalFormFromVisit = (visitData) => ({
  diagnosis: visitData.diagnosis || "",
  treatment: visitData.treatment || "",
  medicalNotes: visitData.medicalNotes || "",
  medicines: visitData.medicines?.length ? visitData.medicines : [],
});

const VisitDetailsPage = () => {
  const { visitId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { formatDateTime } = useLanguage();

  const [visit, setVisit] = useState(null);
  const [form, setForm] = useState({
    diagnosis: "",
    treatment: "",
    medicalNotes: "",
    medicines: [],
  });
  const [isEditingMedical, setIsEditingMedical] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [cancelError, setCancelError] = useState("");

  const canEditMedical =
    ["paid", "done"].includes(visit?.status) &&
    (user?.role === "admin" || user?.role === "doctor" || user?.isSuperAdmin);
  const canCancelVisit =
    user?.isSuperAdmin ||
    user?.role === "admin" ||
    (user?.role === "receptionist" && !visit?.medicalCompleted);

  useEffect(() => {
    let ignore = false;

    Promise.resolve()
      .then(() => {
        setLoading(true);
        setError("");
        return getVisitById(visitId);
      })
      .then((visitData) => {
        if (ignore) return;

        setVisit(visitData);
        setForm(getMedicalFormFromVisit(visitData));
      })
      .catch((err) => {
        if (ignore) return;

        setError(err.response?.data?.message || "Failed to load visit");
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [visitId]);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleMedicineChange = (index, field, value) => {
    setForm((current) => ({
      ...current,
      medicines: current.medicines.map((medicine, medicineIndex) =>
        medicineIndex === index ? { ...medicine, [field]: value } : medicine
      ),
    }));
  };

  const addMedicine = () => {
    setForm((current) => ({
      ...current,
      medicines: [...current.medicines, emptyMedicine],
    }));
  };

  const removeMedicine = (index) => {
    setForm((current) => ({
      ...current,
      medicines: current.medicines.filter((_, medicineIndex) => medicineIndex !== index),
    }));
  };

  const cancelEdit = () => {
    setForm(getMedicalFormFromVisit(visit));
    setSaveError("");
    setIsEditingMedical(false);
  };

  const saveMedicalData = async (event) => {
    event.preventDefault();
    setSaving(true);
    setSaveError("");

    try {
      await updateVisitMedical(visitId, {
        ...form,
        medicines: form.medicines.filter((medicine) =>
          Object.values(medicine).some((value) => value.trim())
        ),
      });

      const updatedVisit = await getVisitById(visitId);
      setVisit(updatedVisit);
      setForm(getMedicalFormFromVisit(updatedVisit));
      setIsEditingMedical(false);
    } catch (err) {
      setSaveError(err.response?.data?.message || "Failed to update medical data");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelVisit = async () => {
    const cancelReason = window.prompt(
      visit.medicalCompleted
        ? "Cancel this visit with recorded medical data? Enter a cancel reason."
        : "Cancel this visit? Enter a cancel reason."
    );

    if (cancelReason === null) return;

    const trimmedReason = cancelReason.trim();

    if (!trimmedReason) {
      setCancelError("Cancel reason is required");
      return;
    }

    setCancelling(true);
    setCancelError("");

    try {
      await cancelVisit(visitId, trimmedReason);
      navigate("/visits", { replace: true });
    } catch (err) {
      setCancelError(err.response?.data?.message || "Failed to cancel visit");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <p>Loading visit...</p>;
  if (error) return <p style={styles.error}>{error}</p>;
  if (!visit) return <p>Visit not found.</p>;

  const patientName = visit.patientId?.name || "Patient";

  return (
    <div>
      <nav style={styles.breadcrumbs} aria-label="Breadcrumb">
        <Link to="/dashboard" style={styles.breadcrumbLink}>Dashboard</Link>
        <span>/</span>
        <Link to="/booking" style={styles.breadcrumbLink}>Booking</Link>
        <span>/</span>
        <span>{patientName}</span>
      </nav>

      <button onClick={() => navigate(-1)} style={styles.backButton}>
        Back
      </button>

      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{patientName}</h1>
          <p style={styles.subtitle}>
            {visit.visitType} - {visit.paidAmount} LE - {formatDateTime(visit.visitDate)}
          </p>
        </div>
        <div style={styles.headerActions}>
          <span style={styles.status}>{visit.status}</span>
          {canCancelVisit && (
            <button
              type="button"
              onClick={handleCancelVisit}
              disabled={cancelling}
              style={{
                ...styles.deleteButton,
                ...(cancelling ? styles.disabledButton : {}),
              }}
            >
              <Trash2 size={16} />
              {cancelling ? "Cancelling..." : "Cancel visit"}
            </button>
          )}
        </div>
      </div>

      {cancelError && <p style={styles.error}>{cancelError}</p>}

      <div style={styles.grid}>
        <InfoCard title="Patient" value={patientName} />
        <InfoCard title="Phone" value={visit.patientId?.phone || "-"} />
        <InfoCard title="Doctor" value={visit.doctorId?.name || "-"} />
        <InfoCard title="Type" value={visit.visitType} />
        <InfoCard title="Paid" value={visit.paidAmount} />
      </div>

      <div style={styles.card}>
        <h3>Visit Information</h3>
        <p><strong>Date:</strong> {formatDateTime(visit.visitDate)}</p>
        <p><strong>Paid:</strong> {visit.paidAmount}</p>
        <p><strong>Payment Method:</strong> {visit.paymentMethod || "-"}</p>
        <p><strong>Payment Notes:</strong> {visit.paymentNotes || "-"}</p>
      </div>

      <div style={styles.card}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>Medical Data</h3>
          {canEditMedical && !isEditingMedical && (
            <Button type="button" onClick={() => setIsEditingMedical(true)} style={styles.editButton}>
              <Edit3 size={16} />
              Edit medical data
            </Button>
          )}
        </div>

        {!canEditMedical && (
          <p style={styles.hint}>Only doctors and admins can edit medical data for paid or done visits.</p>
        )}

        {isEditingMedical ? (
          <form onSubmit={saveMedicalData} style={styles.form}>
            {saveError && <p style={styles.error}>{saveError}</p>}

            <Textarea
              label="Diagnosis"
              name="diagnosis"
              value={form.diagnosis}
              onChange={handleFieldChange}
            />
            <Textarea
              label="Treatment"
              name="treatment"
              value={form.treatment}
              onChange={handleFieldChange}
            />

            <div>
              <div style={styles.sectionHeader}>
                <h4 style={styles.sectionTitle}>Medicines</h4>
                <button type="button" onClick={addMedicine} style={styles.iconButton}>
                  <Plus size={16} />
                  Add medicine
                </button>
              </div>

              {form.medicines.length === 0 && <p style={styles.empty}>No medicines added.</p>}

              {form.medicines.map((medicine, index) => (
                <div key={index} style={styles.medicineRow}>
                  <input
                    placeholder="Name"
                    value={medicine.name}
                    onChange={(event) => handleMedicineChange(index, "name", event.target.value)}
                    style={styles.input}
                  />
                  <input
                    placeholder="Dose"
                    value={medicine.dose}
                    onChange={(event) => handleMedicineChange(index, "dose", event.target.value)}
                    style={styles.input}
                  />
                  <input
                    placeholder="Duration"
                    value={medicine.duration}
                    onChange={(event) => handleMedicineChange(index, "duration", event.target.value)}
                    style={styles.input}
                  />
                  <input
                    placeholder="Instructions"
                    value={medicine.instructions}
                    onChange={(event) =>
                      handleMedicineChange(index, "instructions", event.target.value)
                    }
                    style={styles.input}
                  />
                  <button
                    type="button"
                    onClick={() => removeMedicine(index)}
                    style={styles.removeButton}
                    aria-label="Remove medicine"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <Textarea
              label="Notes"
              name="medicalNotes"
              value={form.medicalNotes}
              onChange={handleFieldChange}
            />

            <div style={styles.actions}>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save medical data"}
              </Button>
              <button type="button" onClick={cancelEdit} style={styles.secondaryButton}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div>
            <p><strong>Diagnosis:</strong> {visit.diagnosis || "-"}</p>
            <p><strong>Treatment:</strong> {visit.treatment || "-"}</p>
            <p><strong>Notes:</strong> {visit.medicalNotes || "-"}</p>
            <div>
              <strong>Medicines:</strong>
              {visit.medicines?.length ? (
                <ul style={styles.medicineList}>
                  {visit.medicines.map((medicine, index) => (
                    <li key={index}>
                      {medicine.name || "Medicine"}
                      {medicine.dose ? ` - ${medicine.dose}` : ""}
                      {medicine.duration ? ` - ${medicine.duration}` : ""}
                      {medicine.instructions ? ` (${medicine.instructions})` : ""}
                    </li>
                  ))}
                </ul>
              ) : (
                <span> -</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const InfoCard = ({ title, value }) => {
  return (
    <div style={styles.infoCard}>
      <p style={styles.infoTitle}>{title}</p>
      <h2 style={styles.infoValue}>{value || "-"}</h2>
    </div>
  );
};

const Textarea = ({ label, ...props }) => {
  return (
    <label style={styles.label}>
      {label}
      <textarea {...props} rows={4} style={styles.textarea} />
    </label>
  );
};

const styles = {
  breadcrumbs: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "var(--text-muted)",
    marginBottom: "14px",
    fontSize: "14px",
  },
  breadcrumbLink: {
    color: "var(--primary)",
    textDecoration: "none",
  },
  backButton: {
    border: "none",
    background: "var(--surface-muted)",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    marginBottom: "16px",
  },
  header: {
    background: "var(--surface)",
    padding: "20px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    alignItems: "flex-start",
  },
  title: {
    margin: 0,
  },
  subtitle: {
    margin: "6px 0 0",
    color: "var(--text-muted)",
  },
  status: {
    background: "var(--primary-soft)",
    color: "var(--primary)",
    borderRadius: "999px",
    padding: "6px 12px",
    textTransform: "capitalize",
    fontWeight: 600,
  },
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
    justifyContent: "flex-end",
  },
  deleteButton: {
    border: "none",
    background: "var(--danger-soft)",
    color: "#b91c1c",
    borderRadius: "8px",
    padding: "8px 12px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontWeight: 600,
  },
  disabledButton: {
    opacity: 0.7,
    cursor: "not-allowed",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "14px",
    marginTop: "18px",
  },
  infoCard: {
    background: "var(--surface)",
    padding: "16px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
  },
  infoTitle: {
    margin: 0,
    color: "var(--text-muted)",
  },
  infoValue: {
    margin: "8px 0 0",
    fontSize: "22px",
  },
  card: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    padding: "20px",
    borderRadius: "8px",
    marginTop: "20px",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "14px",
  },
  sectionTitle: {
    margin: 0,
  },
  editButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  form: {
    display: "grid",
    gap: "16px",
  },
  label: {
    display: "grid",
    gap: "8px",
    fontWeight: 600,
  },
  textarea: {
    border: "1px solid var(--border-strong)",
    background: "var(--surface-muted)",
    borderRadius: "8px",
    padding: "10px",
    resize: "vertical",
    font: "inherit",
    fontWeight: 400,
  },
  input: {
    border: "1px solid var(--border-strong)",
    background: "var(--surface-muted)",
    borderRadius: "8px",
    padding: "10px",
    minWidth: 0,
  },
  medicineRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(120px, 1fr)) auto",
    gap: "8px",
    marginBottom: "8px",
  },
  iconButton: {
    border: "none",
    background: "var(--surface-muted)",
    borderRadius: "8px",
    padding: "8px 10px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  removeButton: {
    border: "none",
    background: "var(--danger-soft)",
    color: "#b91c1c",
    borderRadius: "8px",
    padding: "0 10px",
    cursor: "pointer",
  },
  actions: {
    display: "flex",
    gap: "10px",
  },
  secondaryButton: {
    border: "none",
    background: "var(--surface-muted)",
    borderRadius: "8px",
    padding: "10px 16px",
    cursor: "pointer",
  },
  hint: {
    color: "var(--text-muted)",
    marginTop: 0,
  },
  empty: {
    color: "var(--text-muted)",
  },
  error: {
    color: "#b91c1c",
  },
  medicineList: {
    marginTop: "8px",
  },
};

export default VisitDetailsPage;
