import { useState } from "react";

import { changePassword, updateCurrentUser } from "../../api/authApi";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
  });
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
  });
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [error, setError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileChange = (event) => {
    setProfileForm({
      ...profileForm,
      [event.target.name]: event.target.value,
    });
  };

  const handlePasswordChange = (event) => {
    setPasswordForm({
      ...passwordForm,
      [event.target.name]: event.target.value,
    });
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setProfileMessage("");
    setSavingProfile(true);

    try {
      const updatedUser = await updateCurrentUser(profileForm);
      updateUser(updatedUser);
      setProfileMessage(t("profile.profileUpdated"));
    } catch (err) {
      setError(err.response?.data?.message || t("profile.failedUpdate"));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setPasswordMessage("");
    setSavingPassword(true);

    try {
      await changePassword(passwordForm);
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
      });
      setPasswordMessage(t("profile.passwordChanged"));
    } catch (err) {
      setError(err.response?.data?.message || t("auth.failedChangePassword"));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div>
      <h1>{t("common.profile")}</h1>

      {error && <p style={styles.error}>{error}</p>}

      <div style={styles.grid}>
        <form onSubmit={handleProfileSubmit} style={styles.card}>
          <h3 style={styles.cardTitle}>{t("profile.userDetails")}</h3>

          {profileMessage && <p style={styles.success}>{profileMessage}</p>}

          <label style={styles.label} htmlFor="profile-name">
            {t("common.name")}
          </label>
          <input
            id="profile-name"
            name="name"
            value={profileForm.name}
            onChange={handleProfileChange}
            placeholder={t("common.name")}
            style={styles.input}
            required
          />

          <label style={styles.label} htmlFor="profile-email">
            {t("common.email")}
          </label>
          <input
            id="profile-email"
            value={user?.email || ""}
            style={styles.input}
            disabled
          />

          <button style={styles.button} disabled={savingProfile}>
            {savingProfile ? t("common.saving") : t("profile.saveProfile")}
          </button>
        </form>

        <form onSubmit={handlePasswordSubmit} style={styles.card}>
          <h3 style={styles.cardTitle}>{t("profile.password")}</h3>

          {passwordMessage && <p style={styles.success}>{passwordMessage}</p>}

          <label style={styles.label} htmlFor="old-password">
            {t("common.oldPassword")}
          </label>
          <input
            id="old-password"
            name="oldPassword"
            type="password"
            value={passwordForm.oldPassword}
            onChange={handlePasswordChange}
            placeholder={t("common.oldPassword")}
            style={styles.input}
            required
          />

          <label style={styles.label} htmlFor="new-password">
            {t("common.newPassword")}
          </label>
          <input
            id="new-password"
            name="newPassword"
            type="password"
            value={passwordForm.newPassword}
            onChange={handlePasswordChange}
            placeholder={t("common.newPassword")}
            style={styles.input}
            required
          />

          <button style={styles.button} disabled={savingPassword}>
            {savingPassword ? t("common.saving") : t("auth.changePassword")}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "var(--surface)",
    padding: "20px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    boxShadow: "none",
  },
  cardTitle: {
    marginTop: 0,
  },
  label: {
    display: "block",
    marginTop: "14px",
    marginBottom: "6px",
    color: "var(--text)",
    fontWeight: 600,
  },
  input: {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid var(--border-strong)",
    background: "var(--surface-muted)",
  },
  button: {
    padding: "10px 16px",
    border: "none",
    borderRadius: "8px",
    background: "var(--primary)",
    color: "white",
    cursor: "pointer",
    marginTop: "18px",
  },
  error: {
    color: "#b91c1c",
    marginBottom: "12px",
  },
  success: {
    color: "#047857",
    marginBottom: "12px",
  },
};

export default ProfilePage;
