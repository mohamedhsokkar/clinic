import { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import { deactivateUser, getUsers } from "../../api/userApi";
import { resetUserPassword } from "../../api/authApi";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import AddButton from "../../components/ui/AddButton";
import AddUserModal from "./components/AddUserModal";

const UsersPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [resetResult, setResetResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);

  const isSuperAdmin = user?.isSuperAdmin;

  const loadUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      setError(err.response?.data?.message || t("users.failedLoad"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDeactivate = async (userId) => {
    const confirmed = window.confirm(t("users.deactivateConfirm"));

    if (!confirmed) return;

    try {
      await deactivateUser(userId);
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || t("users.failedDeactivate"));
    }
  };

  const handleResetPassword = async (targetUser) => {
    const confirmed = window.confirm(
      t("users.resetConfirm", { name: targetUser.name })
    );

    if (!confirmed) return;

    setError("");
    setResetResult(null);

    try {
      const data = await resetUserPassword(targetUser._id);
      setResetResult({
        userName: targetUser.name,
        temporaryPassword: data.temporaryPassword,
      });
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || t("users.failedResetPassword"));
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>{t("common.users")}</h1>

        <AddButton
          label={t("users.addUser")}
          icon={<UserPlus size={18} />}
          onClick={() => setIsAddUserOpen(true)}
        />
      </div>

      {error && <p style={styles.error}>{error}</p>}
      {resetResult && (
        <div style={styles.successBox}>
          <strong>{resetResult.userName}</strong> {t("users.tempPassword")}{" "}
          <code style={styles.tempPassword}>{resetResult.temporaryPassword}</code>
        </div>
      )}

      <AddUserModal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        isSuperAdmin={isSuperAdmin}
        onUserCreated={loadUsers}
      />

      <div style={styles.card}>
        <h3>{t("users.usersList")}</h3>

        {loading ? (
          <p>{t("common.loading")}</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>{t("common.name")}</th>
                <th style={styles.th}>{t("common.email")}</th>
                <th style={styles.th}>{t("common.role")}</th>
                <th style={styles.th}>{t("common.status")}</th>
                <th style={styles.th}>{t("common.action")}</th>
              </tr>
            </thead>

            <tbody>
              {users.map((item) => {
                const isCurrentUser = String(item._id) === String(user?.id);
                const canManageUser =
                  !item.isSuperAdmin && item.isActive && !isCurrentUser;

                return (
                  <tr key={item._id}>
                    <td style={styles.td}>{item.name}</td>
                    <td style={styles.td}>{item.email}</td>
                    <td style={styles.td}>
                      {item.isSuperAdmin ? t("common.superAdmin") : t(`users.${item.role}`)}
                    </td>
                    <td style={styles.td}>
                      {item.isActive ? t("common.active") : t("common.inactive")}
                    </td>
                    <td style={styles.td}>
                      {canManageUser && (
                        <div style={styles.actionGroup}>
                          <button
                            type="button"
                            style={styles.secondaryButton}
                            onClick={() => handleResetPassword(item)}
                          >
                            {t("users.resetPassword")}
                          </button>
                          <button
                            type="button"
                            style={styles.dangerButton}
                            onClick={() => handleDeactivate(item._id)}
                          >
                            {t("users.deactivate")}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const styles = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
  },
  title: {
    margin: 0,
  },
  card: {
    background: "var(--surface)",
    padding: "20px",
    borderRadius: "8px",
    marginTop: "20px",
    border: "1px solid var(--border)",
    boxShadow: "none",
  },
  dangerButton: {
    padding: "8px 12px",
    border: "none",
    borderRadius: "8px",
    background: "var(--danger)",
    color: "white",
    cursor: "pointer",
  },
  secondaryButton: {
    padding: "8px 12px",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    background: "var(--surface)",
    color: "var(--text)",
    cursor: "pointer",
  },
  actionGroup: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },
  table: {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: 0,
  },
  th: {
    textAlign: "start",
    borderBottom: "1px solid var(--border)",
    padding: "12px",
  },
  td: {
    borderBottom: "1px solid var(--border)",
    padding: "12px",
  },
  error: {
    color: "#b91c1c",
  },
  successBox: {
    background: "var(--secondary-soft)",
    border: "1px solid #bbf7d0",
    color: "#047857",
    padding: "12px",
    borderRadius: "8px",
  },
  tempPassword: {
    background: "#dcfce7",
    color: "#047857",
  },
};

export default UsersPage;
