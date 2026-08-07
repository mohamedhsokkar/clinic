import { useState } from "react";
import Modal from "../../../components/ui/Modal";
import { updatePatient } from "../../../api/patientApi";
import { useLanguage } from "../../../context/LanguageContext";

const formatDateInput = (value) => {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
};

const getInitialForm = (patient) => ({
  name: patient?.name || "",
  phone: patient?.phone || "",
  gender: patient?.gender || "",
  dateOfBirth: formatDateInput(patient?.dateOfBirth),
  address: patient?.address || "",
  occupation: patient?.occupation || "",
  chronicDiseases: patient?.chronicDiseases?.join(", ") || "",
  howDidYouHearAboutUs: patient?.howDidYouHearAboutUs || "",
  notes: patient?.notes || "",
});

const EditPatientModal = ({ isOpen, patient, onClose, onPatientUpdated }) => {
  const { t } = useLanguage();
  const [form, setForm] = useState(() => getInitialForm(patient));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const updatedPatient = await updatePatient(patient._id, {
        ...form,
        gender: form.gender || undefined,
        dateOfBirth: form.dateOfBirth || undefined,
        chronicDiseases: form.chronicDiseases
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      });

      onPatientUpdated(updatedPatient);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || t("patients.failedUpdate"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} title={t("patients.editPatient")} onClose={onClose}>
      {error && <p style={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <div style={styles.grid}>
          <input name="name" value={form.name} onChange={handleChange} placeholder={t("common.name")} style={styles.input} required />
          <input name="phone" value={form.phone} onChange={handleChange} placeholder={t("common.phone")} style={styles.input} required />

          <select name="gender" value={form.gender} onChange={handleChange} style={styles.input}>
            <option value="">{t("common.gender")}</option>
            <option value="male">{t("common.male")}</option>
            <option value="female">{t("common.female")}</option>
          </select>

          <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} style={styles.input} />
          <input name="address" value={form.address} onChange={handleChange} placeholder={t("common.address")} style={styles.input} />
          <input name="occupation" value={form.occupation} onChange={handleChange} placeholder={t("common.occupation")} style={styles.input} />
          <input name="chronicDiseases" value={form.chronicDiseases} onChange={handleChange} placeholder={t("patients.chronicDiseases")} style={styles.input} />
          <input name="howDidYouHearAboutUs" value={form.howDidYouHearAboutUs} onChange={handleChange} placeholder={t("patients.howDidYouHear")} style={styles.input} />
        </div>

        <textarea name="notes" value={form.notes} onChange={handleChange} placeholder={t("common.notes")} style={styles.textarea} />

        <button style={styles.button} disabled={saving}>
          {saving ? t("common.saving") : t("patients.saveChanges")}
        </button>
      </form>
    </Modal>
  );
};

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "12px",
  },
  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid var(--border-strong)",
    background: "var(--surface-muted)",
  },
  textarea: {
    width: "100%",
    marginTop: "12px",
    minHeight: "80px",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid var(--border-strong)",
    background: "var(--surface-muted)",
  },
  button: {
    marginTop: "16px",
    padding: "10px 16px",
    border: "none",
    borderRadius: "8px",
    background: "var(--primary)",
    color: "white",
    cursor: "pointer",
  },
  error: {
    color: "#b91c1c",
  },
};

export default EditPatientModal;
