import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { getAuthLandingPath } from "../../utils/authRoutes";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const user = await login(form);

      if (user.mustChangePassword) {
        navigate("/change-password");
        return;
      }

      navigate(getAuthLandingPath(user));
    } catch (err) {
      setError(
        err.response?.data?.message || t("auth.loginFailed")
      );
    }
  };

  return (
    <div style={styles.page}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <button
          type="button"
          onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
          style={styles.languageButton}
          aria-label={t("common.language")}
        >
          {language === "ar" ? "EN" : "ع"}
        </button>
        <div style={styles.logoMark}>C+</div>
        <h1 style={styles.title}>{t("common.appName")}</h1>
        <p style={styles.subtitle}>{t("auth.loginSubtitle")}</p>

        {error && <div style={styles.error}>{error}</div>}

        <label style={styles.label}>{t("common.email")}</label>
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          style={styles.input}
          placeholder="admin@test.com"
        />

        <label style={styles.label}>{t("common.password")}</label>
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          style={styles.input}
          placeholder={t("common.password")}
        />

        <button disabled={loading} style={styles.button}>
          {loading ? t("auth.loggingIn") : t("auth.login")}
        </button>
      </form>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--background)",
    padding: "24px",
  },
  card: {
    position: "relative",
    width: "min(380px, 100%)",
    background: "var(--surface)",
    padding: "32px",
    borderRadius: "12px",
    border: "1px solid var(--border)",
    boxShadow: "var(--shadow-soft)",
  },
  languageButton: {
    position: "absolute",
    top: "16px",
    insetInlineEnd: "16px",
    border: "1px solid var(--border)",
    background: "var(--surface)",
    color: "var(--text)",
    borderRadius: "8px",
    minWidth: "44px",
    height: "40px",
    cursor: "pointer",
    fontWeight: 700,
  },
  logoMark: {
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    background: "var(--primary)",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    marginBottom: "18px",
  },
  title: {
    margin: 0,
    fontSize: "28px",
    fontWeight: 500,
  },
  subtitle: {
    color: "var(--text-muted)",
    marginBottom: "24px",
  },
  label: {
    display: "block",
    marginBottom: "6px",
    marginTop: "14px",
    fontWeight: 600,
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid var(--border-strong)",
    background: "var(--surface-muted)",
    fontSize: "14px",
  },
  button: {
    width: "100%",
    marginTop: "22px",
    padding: "12px",
    borderRadius: "8px",
    border: "none",
    background: "var(--primary)",
    color: "white",
    fontWeight: 700,
    cursor: "pointer",
  },
  error: {
    background: "var(--danger-soft)",
    color: "#991b1b",
    padding: "10px",
    borderRadius: "8px",
    marginBottom: "12px",
  },
};

export default LoginPage;
