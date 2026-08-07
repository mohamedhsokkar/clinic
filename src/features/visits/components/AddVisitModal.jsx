import { useState, useEffect } from "react";
import Modal from "../../../components/ui/Modal";
import PatientSearchSelect from "../../../components/ui/PatientSearchSelect";
import { createVisit } from "../../../api/visitApi";
import { getPatientLastVisit } from "../../../api/patientApi";
import { getClinics } from "../../../api/clinicApi";
import { useLanguage } from "../../../context/LanguageContext";

const AddVisitModal = ({ isOpen, onClose, patients = [], onVisitCreated, initialVisitDate = "" }) => {
  const { t, formatNumber, formatMoney, formatDateTime } = useLanguage();
  const [form, setForm] = useState({
    patientId: "",
    visitDate: "",
    visitType: "examination",
    price: "",
    paidAmount: "",
    paymentMethod: "cash",
    paymentNotes: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [clinics, setClinics] = useState([]);
  const [selectedPatientSnapshot, setSelectedPatientSnapshot] = useState(null);
  const [lastVisit, setLastVisit] = useState(null);
  const [lastVisitLoading, setLastVisitLoading] = useState(false);
  const [lastVisitError, setLastVisitError] = useState("");

  const legacyServicesFromPrices = (servicePrices = {}) => [
    { key: "examination", name: t("visits.services.examination"), price: servicePrices.examination ?? 0, isActive: true },
    { key: "followUp", name: t("visits.services.followUp"), price: servicePrices.followUp ?? 0, isActive: true },
    { key: "emergency", name: t("visits.services.emergency"), price: servicePrices.emergency ?? 0, isActive: true },
  ];

  const selectedPatient =
    selectedPatientSnapshot ||
    patients.find((patient) => patient._id === form.patientId);
  const selectedClinic =
    clinics.find((clinic) => String(clinic._id) === String(selectedPatient?.clinicId)) ||
    clinics[0];
  const services = (selectedClinic?.services?.length
    ? selectedClinic.services
    : legacyServicesFromPrices(selectedClinic?.servicePrices)
  ).filter((service) => service.isActive !== false);
  const selectedService = services.find((service) => service.key === form.visitType);
  const formatServicePrice = (price) => formatNumber(price);
  const getServiceName = (service) =>
    t(`visits.services.${service.key}`) !== `visits.services.${service.key}`
      ? t(`visits.services.${service.key}`)
      : service.name;

  useEffect(() => {
    if (!isOpen) return;

    const loadClinics = async () => {
      try {
        const data = await getClinics();
        setClinics(data);
      } catch (err) {
        setError(err.response?.data?.message || t("visits.failedClinicServices"));
      }
    };

    loadClinics();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && initialVisitDate) {
      setForm((prev) => ({
        ...prev,
        visitDate: initialVisitDate,
      }));
    }
  }, [isOpen, initialVisitDate]);

  useEffect(() => {
    if (!isOpen || services.length === 0) return;

    const nextService = selectedService || services[0];

    setForm((prev) => ({
      ...prev,
      visitType: nextService.key,
      price: String(nextService.price ?? 0),
      paidAmount: String(nextService.price ?? 0),
    }));
  }, [isOpen, selectedClinic?._id, form.visitType, services.length]);

  useEffect(() => {
    if (!isOpen || !form.patientId) {
      setLastVisit(null);
      setLastVisitError("");
      setLastVisitLoading(false);
      return;
    }

    let ignore = false;

    const loadLastVisit = async () => {
      setLastVisitLoading(true);
      setLastVisitError("");

      try {
        const data = await getPatientLastVisit(form.patientId);

        if (!ignore) {
          setLastVisit(data);
        }
      } catch (err) {
        if (!ignore) {
          setLastVisit(null);
          setLastVisitError(err.response?.data?.message || t("visits.failedLastVisit"));
        }
      } finally {
        if (!ignore) {
          setLastVisitLoading(false);
        }
      }
    };

    loadLastVisit();

    return () => {
      ignore = true;
    };
  }, [form.patientId, isOpen, t]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "visitType") {
      const nextService = services.find((service) => service.key === value);

      setForm({
        ...form,
        visitType: value,
        price: String(nextService?.price ?? 0),
        paidAmount: String(nextService?.price ?? 0),
      });

      return;
    }

    setForm({
      ...form,
      [name]: value,
    });
  };

  const handlePatientChange = (patient) => {
    setSelectedPatientSnapshot(patient);
    setForm({
      ...form,
      patientId: patient?._id || "",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await createVisit({
        patientId: form.patientId,
        visitDate: form.visitDate,
        visitType: form.visitType,
        price: Number(selectedService?.price ?? form.price),
        paidAmount: Number(form.paidAmount || 0),
        paymentMethod: form.paymentMethod,
        paymentNotes: form.paymentNotes,
      });

      setForm({
        patientId: "",
        visitDate: "",
        visitType: "examination",
        price: "",
        paidAmount: "",
        paymentMethod: "cash",
        paymentNotes: "",
      });
      setSelectedPatientSnapshot(null);
      setLastVisit(null);
      setLastVisitError("");

      onVisitCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || t("visits.failedCreate"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} title={t("visits.addNewVisit")} onClose={onClose}>
      {error && <p style={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <div style={styles.grid}>
          <div style={styles.patientColumn}>
            <PatientSearchSelect
              value={form.patientId}
              selectedPatient={selectedPatient}
              onChange={handlePatientChange}
              placeholder={t("visits.searchPatient")}
              required
            />
          </div>

          {form.patientId && (
            <LastVisitSummary
              lastVisit={lastVisit}
              loading={lastVisitLoading}
              error={lastVisitError}
              getServiceName={getServiceName}
              formatDateTime={formatDateTime}
              formatMoney={formatMoney}
              t={t}
            />
          )}
          
          <input
            name="visitDate"
            type="datetime-local"
            value={form.visitDate}
            onChange={handleChange}
            style={styles.input}
            required
          />

          <select
            name="visitType"
            value={form.visitType}
            onChange={handleChange}
            style={styles.input}
          >
            {services.map((service) => (
              <option key={service.key} value={service.key}>
                {getServiceName(service)} - {formatServicePrice(service.price)}
              </option>
            ))}
          </select>

          <input
            name="paidAmount"
            type="number"
            value={form.paidAmount}
            onChange={handleChange}
            placeholder={t("visits.paidAmount")}
            style={styles.input}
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
          name="paymentNotes"
          value={form.paymentNotes}
          onChange={handleChange}
          placeholder={t("visits.paymentNotes")}
          style={styles.textarea}
        />

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? t("common.saving") : t("visits.saveVisit")}
        </button>
      </form>
    </Modal>
  );
};

const LastVisitSummary = ({
  lastVisit,
  loading,
  error,
  getServiceName,
  formatDateTime,
  formatMoney,
  t,
}) => {
  if (loading) {
    return (
      <div style={styles.lastVisitCard}>
        <strong style={styles.lastVisitTitle}>{t("visits.lastVisit")}</strong>
        <p style={styles.lastVisitMuted}>{t("visits.loadingLastVisit")}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.lastVisitCard}>
        <strong style={styles.lastVisitTitle}>{t("visits.lastVisit")}</strong>
        <p style={styles.error}>{error}</p>
      </div>
    );
  }

  if (!lastVisit) {
    return (
      <div style={styles.lastVisitCard}>
        <strong style={styles.lastVisitTitle}>{t("visits.lastVisit")}</strong>
        <p style={styles.lastVisitMuted}>{t("visits.noPreviousVisit")}</p>
      </div>
    );
  }

  const serviceName = getServiceName({
    key: lastVisit.visitType,
    name: lastVisit.visitType,
  });

  return (
    <div style={styles.lastVisitCard}>
      <strong style={styles.lastVisitTitle}>{t("visits.lastVisit")}</strong>
      <dl style={styles.lastVisitList}>
        <div>
          <dt style={styles.lastVisitTerm}>{t("visits.lastVisitDate")}</dt>
          <dd style={styles.lastVisitValue}>
            {formatDateTime(lastVisit.visitDate)}
            {Number.isFinite(lastVisit.daysFromToday) && (
              <span style={styles.lastVisitMuted}>
                {" "}
                ({t("visits.daysAgo", { count: lastVisit.daysFromToday })})
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt style={styles.lastVisitTerm}>{t("visits.lastVisitType")}</dt>
          <dd style={styles.lastVisitValue}>{serviceName}</dd>
        </div>
        <div>
          <dt style={styles.lastVisitTerm}>{t("visits.lastVisitPaidAmount")}</dt>
          <dd style={styles.lastVisitValue}>{formatMoney(lastVisit.paidAmount)}</dd>
        </div>
      </dl>
    </div>
  );
};

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "12px",
  },
  patientColumn: {
    minWidth: 0,
  },
  lastVisitCard: {
    border: "1px solid var(--border)",
    background: "var(--surface-muted)",
    borderRadius: "8px",
    padding: "10px 12px",
    minHeight: "44px",
  },
  lastVisitTitle: {
    display: "block",
    color: "var(--text-h)",
    fontSize: "13px",
    marginBottom: "8px",
  },
  lastVisitList: {
    display: "grid",
    gap: "6px",
    margin: 0,
    fontSize: "13px",
  },
  lastVisitMuted: {
    color: "var(--text-muted)",
    fontSize: "13px",
  },
  lastVisitTerm: {
    color: "var(--text-muted)",
    fontSize: "12px",
    margin: 0,
  },
  lastVisitValue: {
    color: "var(--text-h)",
    fontSize: "13px",
    fontWeight: 600,
    margin: 0,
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

export default AddVisitModal;
