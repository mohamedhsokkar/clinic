import { useEffect, useState } from "react";
import { PenLine, Plus, Trash2 } from "lucide-react";
import { cancelExpense, getExpenses } from "../../api/expenseApi";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import AddButton from "../../components/ui/AddButton";
import AddExpenseModal from "./components/AddExpenseModal";

const categoryColors = {
  salary: "#185FA5",
  equipment: "#1D9E75",
  supplies: "#EF9F27",
  utilities: "#8B5CF6",
  rent: "#E24B4A",
  maintenance: "#F59E0B",
  marketing: "#0EA5E9",
  other: "#6B7280",
};

const getCategoryStyle = (category) => {
  const color = categoryColors[category] || categoryColors.other;

  return {
    ...styles.categoryBadge,
    backgroundColor: `${color}15`,
    color,
  };
};

const ExpensesPage = () => {
  const { user } = useAuth();
  const { t, formatDate } = useLanguage();

  const [expenses, setExpenses] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [cancellingExpenseId, setCancellingExpenseId] = useState("");
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const canCreateExpense = user?.role === "admin" || user?.isSuperAdmin;
  const canCancelExpense = canCreateExpense;
  const canEditExpense = canCreateExpense;

  const loadExpenses = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getExpenses({ status: "active" });
      setExpenses(data);
    } catch (err) {
      setError(err.response?.data?.message || t("expenses.failedLoad"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const openAddExpenseModal = () => {
    setEditingExpense(null);
    setIsAddExpenseOpen(true);
  };

  const openEditExpenseModal = (expense) => {
    setEditingExpense(expense);
    setIsAddExpenseOpen(true);
  };

  const closeExpenseModal = () => {
    setIsAddExpenseOpen(false);
    setEditingExpense(null);
  };

  const handleCancelExpense = async (expense) => {
    const cancelReason = window.prompt(
      t("expenses.cancelPrompt", { title: expense.title })
    );

    if (cancelReason === null) return;

    const trimmedReason = cancelReason.trim();

    if (!trimmedReason) {
      setError(t("expenses.cancelReasonRequired"));
      return;
    }

    setCancellingExpenseId(expense._id);
    setError("");

    try {
      await cancelExpense(expense._id, trimmedReason);
      await loadExpenses();
    } catch (err) {
      setError(err.response?.data?.message || t("expenses.failedCancel"));
    } finally {
      setCancellingExpenseId("");
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>{t("common.expenses")}</h1>

        {canCreateExpense && (
          <AddButton
            label={t("expenses.addExpense")}
            icon={<Plus size={18} />}
            onClick={openAddExpenseModal}
          />
        )}
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {canCreateExpense && (
        <AddExpenseModal
          isOpen={isAddExpenseOpen}
          onClose={closeExpenseModal}
          onExpenseSaved={loadExpenses}
          expense={editingExpense}
        />
      )}

      <div style={styles.card}>
        <h3>{t("expenses.expensesList")}</h3>

        {loading ? (
          <p>{t("common.loading")}</p>
        ) : (
          <div className="table-scroll">
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>{t("common.date")}</th>
                  <th style={styles.th}>{t("common.title")}</th>
                  <th style={styles.th}>{t("expenses.category")}</th>
                  <th style={styles.th}>{t("common.amount")}</th>
                  <th style={styles.th}>{t("expenses.payment")}</th>
                  {(canEditExpense || canCancelExpense) && (
                    <th style={styles.th}>{t("common.actions")}</th>
                  )}
                </tr>
              </thead>

              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense._id}>
                    <td style={styles.td}>
                      {formatDate(expense.expenseDate)}
                    </td>
                    <td style={styles.td}>{expense.title}</td>
                    <td style={styles.td}>
                      <span style={getCategoryStyle(expense.category)}>
                        {t(`expenses.categories.${expense.category}`)}
                      </span>
                    </td>
                    <td style={styles.td}>{expense.amount}</td>
                    <td style={styles.td}>{expense.paymentMethod}</td>
                    {(canEditExpense || canCancelExpense) && (
                      <td style={styles.td}>
                        <div style={styles.actionGroup}>
                          {canEditExpense && (
                            <button
                              type="button"
                              onClick={() => openEditExpenseModal(expense)}
                              style={styles.editButton}
                            >
                              <PenLine size={16} />
                              {t("common.edit")}
                            </button>
                          )}

                          {canCancelExpense && (
                            <button
                              type="button"
                              onClick={() => handleCancelExpense(expense)}
                              disabled={cancellingExpenseId === expense._id}
                              style={{
                                ...styles.cancelButton,
                                ...(cancellingExpenseId === expense._id
                                  ? styles.disabledButton
                                  : {}),
                              }}
                            >
                              <Trash2 size={16} />
                              {cancellingExpenseId === expense._id
                                ? t("common.cancelling")
                                : t("common.cancel")}
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
  categoryBadge: {
    display: "inline-flex",
    alignItems: "center",
    borderRadius: "6px",
    padding: "4px 8px",
    fontSize: "12px",
    fontWeight: 600,
    lineHeight: 1,
    whiteSpace: "nowrap",
  },
  actionGroup: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },
  editButton: {
    border: "1px solid var(--border)",
    background: "var(--surface)",
    color: "var(--text)",
    borderRadius: "8px",
    padding: "8px 10px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontWeight: 600,
  },
  cancelButton: {
    border: "none",
    background: "var(--danger-soft)",
    color: "#b91c1c",
    borderRadius: "8px",
    padding: "8px 10px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontWeight: 600,
  },
  disabledButton: {
    opacity: 0.7,
    cursor: "not-allowed",
  },
};

export default ExpensesPage;
