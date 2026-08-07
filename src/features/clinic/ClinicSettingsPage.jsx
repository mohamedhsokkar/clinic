import { useEffect, useState } from "react";
import { getClinics, updateClinic } from "../../api/clinicApi";
import { useLanguage } from "../../context/LanguageContext";

const emptyService = {
  key: "",
  name: "",
  price: "",
  isActive: true,
};

const ClinicSettingsPage = () => {
  const { t } = useLanguage();
  const [clinic, setClinic] = useState(null);
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const legacyServicesFromPrices = (servicePrices = {}) => [
    { key: "examination", name: t("visits.services.examination"), price: servicePrices.examination ?? 0, isActive: true },
    { key: "followUp", name: t("visits.services.followUp"), price: servicePrices.followUp ?? 0, isActive: true },
    { key: "emergency", name: t("visits.services.emergency"), price: servicePrices.emergency ?? 0, isActive: true },
  ];

  const loadClinic = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getClinics();
      const currentClinic = data[0];

      setClinic(currentClinic);
      setServices(
        currentClinic?.services?.length
          ? currentClinic.services
          : legacyServicesFromPrices(currentClinic?.servicePrices)
      );
    } catch (err) {
      setError(err.response?.data?.message || t("clinicSettings.failedLoad"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClinic();
  }, []);

  const handleServiceChange = (index, field, value) => {
    setServices((prev) =>
      prev.map((service, serviceIndex) =>
        serviceIndex === index ? { ...service, [field]: value } : service
      )
    );
  };

  const handleAddService = () => {
    setServices((prev) => [...prev, { ...emptyService }]);
  };

  const handleRemoveService = (index) => {
    setServices((prev) => prev.filter((_, serviceIndex) => serviceIndex !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      const savedClinic = await updateClinic(clinic._id, {
        services: services.map((service) => ({
          key: service.key,
          name: service.name,
          price: Number(service.price || 0),
          isActive: service.isActive,
        })),
      });

      setClinic(savedClinic);
      setServices(savedClinic.services || []);
      setMessage(t("clinicSettings.updated"));
    } catch (err) {
      setError(err.response?.data?.message || t("clinicSettings.failedUpdate"));
    }
  };

  if (loading) return <p>{t("clinicSettings.loading")}</p>;
  if (!clinic) return <p>{t("clinicSettings.noClinic")}</p>;

  const maxServices = clinic.maxServices ?? 3;
  const canAddService = services.length < maxServices;

  return (
    <div>
      <h1>{t("common.clinic")}</h1>
      <p style={styles.subtitle}>{clinic.name}</p>

      {error && <p style={styles.error}>{error}</p>}
      {message && <p style={styles.success}>{message}</p>}

      <form onSubmit={handleSubmit} style={styles.card}>
        <div style={styles.header}>
          <h3>{t("clinicSettings.services")}</h3>
          <span style={styles.limit}>
            {t("clinicSettings.serviceCount", {
              count: services.length,
              max: maxServices,
            })}
          </span>
        </div>

        <div style={styles.serviceList}>
          {services.map((service, index) => (
            <div key={`${service.key}-${index}`} style={styles.serviceRow}>
              <input
                value={service.name}
                onChange={(event) => handleServiceChange(index, "name", event.target.value)}
                placeholder={t("clinicSettings.serviceName")}
                style={styles.input}
                required
              />

              <input
                value={service.price}
                onChange={(event) => handleServiceChange(index, "price", event.target.value)}
                type="number"
                min="0"
                placeholder={t("clinicSettings.price")}
                style={styles.input}
                required
              />

              <label style={styles.checkboxLabel}>
                <input
                  checked={service.isActive !== false}
                  onChange={(event) => handleServiceChange(index, "isActive", event.target.checked)}
                  type="checkbox"
                />
                {t("common.active")}
              </label>

              <button
                type="button"
                onClick={() => handleRemoveService(index)}
                style={styles.secondaryButton}
                disabled={services.length <= 1}
              >
                {t("common.remove")}
              </button>
            </div>
          ))}
        </div>

        <div style={styles.actions}>
          <button
            type="button"
            onClick={handleAddService}
            style={styles.secondaryButton}
            disabled={!canAddService}
          >
            {t("clinicSettings.addService")}
          </button>

          <button type="submit" style={styles.button}>
            {t("clinicSettings.saveServices")}
          </button>
        </div>
      </form>
    </div>
  );
};

const styles = {
  subtitle: {
    color: "var(--text-muted)",
  },
  card: {
    background: "var(--surface)",
    padding: "20px",
    borderRadius: "8px",
    marginTop: "20px",
    border: "1px solid var(--border)",
    boxShadow: "none",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
  },
  limit: {
    color: "var(--text-muted)",
    fontSize: "14px",
  },
  serviceList: {
    display: "grid",
    gap: "12px",
    marginTop: "12px",
  },
  serviceRow: {
    display: "grid",
    gridTemplateColumns: "minmax(180px, 1fr) minmax(120px, 180px) auto auto",
    gap: "12px",
    alignItems: "center",
  },
  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid var(--border-strong)",
    background: "var(--surface-muted)",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  actions: {
    display: "flex",
    gap: "12px",
    marginTop: "16px",
  },
  button: {
    padding: "10px 16px",
    border: "none",
    borderRadius: "8px",
    background: "var(--primary)",
    color: "white",
    cursor: "pointer",
  },
  secondaryButton: {
    padding: "10px 16px",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    background: "var(--surface)",
    cursor: "pointer",
  },
  error: {
    color: "#b91c1c",
  },
  success: {
    color: "#047857",
  },
};

export default ClinicSettingsPage;
