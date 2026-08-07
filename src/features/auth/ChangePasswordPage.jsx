import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { changePassword } from "../../api/authApi";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { getAuthLandingPath } from "../../utils/authRoutes";

const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();

  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
  });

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
      await changePassword(form);
      updateUser({
        ...user,
        mustChangePassword: false,
      });
      navigate(getAuthLandingPath(user));
    } catch (err) {
      setError(err.response?.data?.message || t("auth.failedChangePassword"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h1>{t("auth.changePassword")}</h1>
        <p style={styles.subtitle}>{t("auth.tempPasswordRequired")}</p>

        {error && <p style={styles.error}>{error}</p>}

        <input
          name="oldPassword"
          type="password"
          value={form.oldPassword}
          onChange={handleChange}
          placeholder={t("common.oldPassword")}
          style={styles.input}
          required
        />

        <input
          name="newPassword"
          type="password"
          value={form.newPassword}
          onChange={handleChange}
          placeholder={t("common.newPassword")}
          style={styles.input}
          required
        />

        <button style={styles.button} disabled={loading}>
          {loading ? t("common.saving") : t("auth.changePassword")}
        </button>
      </form>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    background: "var(--background)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "min(380px, 100%)",
    background: "var(--surface)",
    padding: "28px",
    borderRadius: "12px",
    border: "1px solid var(--border)",
    boxShadow: "var(--shadow-soft)",
  },
  subtitle: {
    color: "var(--text-muted)",
  },
  input: {
    width: "100%",
    padding: "10px",
    marginTop: "12px",
    borderRadius: "8px",
    border: "1px solid var(--border-strong)",
    background: "var(--surface-muted)",
  },
  button: {
    width: "100%",
    marginTop: "18px",
    padding: "12px",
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

export default ChangePasswordPage;
