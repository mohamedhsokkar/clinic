import { useEffect, useState } from "react";
import Modal from "../../../components/ui/Modal";
import { createExpense, updateExpense } from "../../../api/expenseApi";
import { useLanguage } from "../../../context/LanguageContext";

const formatDateValue = (value = new Date()) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return formatDateValue();
  }

  const timezoneOffset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 10);
};

const getInitialForm = () => ({
  title: "",
  amount: "",
  category: "other",
  expenseDate: formatDateValue(),
  paymentMethod: "cash",
  notes: "",
});

const getFormFromExpense = (expense) => ({
  title: expense?.title || "",
  amount: expense?.amount ?? "",
  category: expense?.category || "other",
  expenseDate: formatDateValue(expense?.expenseDate),
  paymentMethod: expense?.paymentMethod || "cash",
  notes: expense?.notes || "",
});

const AddExpenseModal = ({ isOpen, onClose, onExpenseSaved, expense = null }) => {
  const { t } = useLanguage();
  const [form, setForm] = useState(getInitialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isEditing = Boolean(expense?._id);

  useEffect(() => {
    if (!isOpen) return;

    setError("");
    setForm(isEditing ? getFormFromExpense(expense) : getInitialForm());
  }, [expense, isEditing, isOpen]);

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
        ...form,
        amount: Number(form.amount),
      };

      if (isEditing) {
        await updateExpense(expense._id, payload);
      } else {
        await createExpense(payload);
      }

      setForm(getInitialForm());
      onExpenseSaved();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          t(isEditing ? "expenses.failedUpdate" : "expenses.failedCreate")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={isEditing ? t("expenses.editExpense") : t("expenses.addNewExpense")}
      onClose={onClose}
    >
      {error && <p style={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <div style={styles.grid}>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder={t("expenses.expenseTitle")}
            style={styles.input}
            required
          />

          <input
            name="amount"
            type="number"
            value={form.amount}
            onChange={handleChange}
            placeholder={t("common.amount")}
            style={styles.input}
            required
          />

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="rent">{t("expenses.categories.rent")}</option>
            <option value="salary">{t("expenses.categories.salary")}</option>
            <option value="utilities">{t("expenses.categories.utilities")}</option>
            <option value="equipment">{t("expenses.categories.equipment")}</option>
            <option value="maintenance">{t("expenses.categories.maintenance")}</option>
            <option value="supplies">{t("expenses.categories.supplies")}</option>
            <option value="marketing">{t("expenses.categories.marketing")}</option>
            <option value="other">{t("expenses.categories.other")}</option>
          </select>

          <input
            name="expenseDate"
            type="date"
            value={form.expenseDate}
            onChange={handleChange}
            style={styles.input}
            required
          />

          <select
            name="paymentMethod"
            value={form.paymentMethod}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="cash">{t("visits.paymentMethods.cash")}</option>
            <option value="card">{t("visits.paymentMethods.card")}</option>
            <option value="wallet">{t("visits.paymentMethods.wallet")}</option>
            <option value="bank_transfer">{t("visits.paymentMethods.bank_transfer")}</option>
          </select>
        </div>

        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          placeholder={t("common.notes")}
          style={styles.textarea}
        />

        <button type="submit" disabled={loading} style={styles.button}>
          {loading
            ? t("common.saving")
            : isEditing
              ? t("expenses.updateExpense")
              : t("expenses.saveExpense")}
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

export default AddExpenseModal;
