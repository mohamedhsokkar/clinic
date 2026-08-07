import { useState } from "react";
import Modal from "../../../components/ui/Modal";
import { createUser } from "../../../api/userApi";
import { useLanguage } from "../../../context/LanguageContext";

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "doctor",
  clinicId: "",
};

const AddUserModal = ({ isOpen, onClose, isSuperAdmin, onUserCreated }) => {
  const { t } = useLanguage();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      };

      if (isSuperAdmin && form.clinicId) {
        payload.clinicId = form.clinicId;
      }

      await createUser(payload);

      setForm(initialForm);
      onUserCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || t("users.failedCreate"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} title={t("users.addNewUser")} onClose={onClose}>
      {error && <p style={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <div style={styles.grid}>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder={t("common.name")}
            style={styles.input}
            required
          />

          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder={t("common.email")}
            style={styles.input}
            required
          />

          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder={t("common.password")}
            style={styles.input}
            required
          />

          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="admin">{t("users.admin")}</option>
            <option value="doctor">{t("users.doctor")}</option>
            <option value="receptionist">{t("users.receptionist")}</option>
          </select>

          {isSuperAdmin && (
            <input
              name="clinicId"
              value={form.clinicId}
              onChange={handleChange}
              placeholder={t("users.clinicIdForSuperAdmin")}
              style={styles.input}
            />
          )}
        </div>

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? t("common.saving") : t("users.saveUser")}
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

export default AddUserModal;
