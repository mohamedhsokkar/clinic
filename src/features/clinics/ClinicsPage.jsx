import { useEffect, useState } from "react";
import { createClinic, getClinics, updateClinic } from "../../api/clinicApi";
import { useLanguage } from "../../context/LanguageContext";

const ClinicsPage = () => {
  const { t } = useLanguage();
  const [clinics, setClinics] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    examination: "",
    followUp: "",
    emergency: "",
    admins: 1,
    doctors: 0,
    receptionists: 0,
    maxServices: 3,
  });
  const [maxServicesByClinic, setMaxServicesByClinic] = useState({});

  const loadClinics = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getClinics();
      setClinics(data);
      setMaxServicesByClinic(
        data.reduce((values, clinic) => ({
          ...values,
          [clinic._id]: clinic.maxServices ?? 3,
        }), {})
      );
    } catch (err) {
      setError(err.response?.data?.message || t("clinics.failedLoad"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClinics();
  }, []);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleCreateClinic = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await createClinic({
        name: form.name,
        address: form.address,
        phone: form.phone,
        email: form.email,
        servicePrices: {
          examination: Number(form.examination || 0),
          followUp: Number(form.followUp || 0),
          emergency: Number(form.emergency || 0),
        },
        allowedStaff: {
          admins: Number(form.admins || 0),
          doctors: Number(form.doctors || 0),
          receptionists: Number(form.receptionists || 0),
        },
        maxServices: Number(form.maxServices || 3),
      });

      setForm({
        name: "",
        address: "",
        phone: "",
        email: "",
        examination: "",
        followUp: "",
        emergency: "",
        admins: 1,
        doctors: 0,
        receptionists: 0,
        maxServices: 3,
      });

      loadClinics();
    } catch (err) {
      setError(err.response?.data?.message || t("clinics.failedCreate"));
    }
  };

  const handleMaxServicesChange = (clinicId, value) => {
    setMaxServicesByClinic({
      ...maxServicesByClinic,
      [clinicId]: value,
    });
  };

  const handleUpdateMaxServices = async (clinicId) => {
    setError("");

    try {
      await updateClinic(clinicId, {
        maxServices: Number(maxServicesByClinic[clinicId] || 1),
      });

      loadClinics();
    } catch (err) {
      setError(err.response?.data?.message || t("clinics.failedUpdateMaxServices"));
    }
  };

  return (
    <div>
      <h1>{t("common.clinics")}</h1>

      {error && <p style={styles.error}>{error}</p>}

      <form onSubmit={handleCreateClinic} style={styles.card}>
        <h3>{t("clinics.createClinic")}</h3>

        <div style={styles.formGrid}>
          <input name="name" value={form.name} onChange={handleChange} placeholder={t("clinics.clinicName")} style={styles.input} required />
          <input name="address" value={form.address} onChange={handleChange} placeholder={t("common.address")} style={styles.input} />
          <input name="phone" value={form.phone} onChange={handleChange} placeholder={t("common.phone")} style={styles.input} />
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder={t("common.email")} style={styles.input} />

          <input name="examination" type="number" value={form.examination} onChange={handleChange} placeholder={t("clinics.examinationPrice")} style={styles.input} />
          <input name="followUp" type="number" value={form.followUp} onChange={handleChange} placeholder={t("clinics.followUpPrice")} style={styles.input} />
          <input name="emergency" type="number" value={form.emergency} onChange={handleChange} placeholder={t("clinics.emergencyPrice")} style={styles.input} />

          <input name="admins" type="number" value={form.admins} onChange={handleChange} placeholder={t("clinics.allowedAdmins")} style={styles.input} />
          <input name="doctors" type="number" value={form.doctors} onChange={handleChange} placeholder={t("clinics.allowedDoctors")} style={styles.input} />
          <input name="receptionists" type="number" value={form.receptionists} onChange={handleChange} placeholder={t("clinics.allowedReceptionists")} style={styles.input} />
          <input name="maxServices" type="number" min="1" value={form.maxServices} onChange={handleChange} placeholder={t("clinics.maxServices")} style={styles.input} />
        </div>

        <button style={styles.button}>{t("clinics.createClinic")}</button>
      </form>

      <div style={styles.card}>
        <h3>{t("clinics.clinicsList")}</h3>

        {loading ? (
          <p>{t("common.loading")}</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>{t("common.name")}</th>
                <th style={styles.th}>{t("common.phone")}</th>
                <th style={styles.th}>{t("common.email")}</th>
                <th style={styles.th}>{t("clinics.prices")}</th>
                <th style={styles.th}>{t("clinics.staffLimits")}</th>
                <th style={styles.th}>{t("clinics.maxServices")}</th>
              </tr>
            </thead>

            <tbody>
              {clinics.map((clinic) => (
                <tr key={clinic._id}>
                  <td style={styles.td}>{clinic.name}</td>
                  <td style={styles.td}>{clinic.phone || "-"}</td>
                  <td style={styles.td}>{clinic.email || "-"}</td>
                  <td style={styles.td}>
                    {t("clinics.examFollow", {
                      exam: clinic.servicePrices?.examination ?? 0,
                      follow: clinic.servicePrices?.followUp ?? 0,
                    })}
                  </td>
                  <td style={styles.td}>
                    {t("clinics.staffSummary", {
                      admins: clinic.allowedStaff?.admins ?? 0,
                      doctors: clinic.allowedStaff?.doctors ?? 0,
                      receptionists: clinic.allowedStaff?.receptionists ?? 0,
                    })}
                  </td>
                  <td style={styles.td}>
                    <input
                      type="number"
                      min="1"
                      value={maxServicesByClinic[clinic._id] ?? clinic.maxServices ?? 3}
                      onChange={(event) => handleMaxServicesChange(clinic._id, event.target.value)}
                      style={styles.smallInput}
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdateMaxServices(clinic._id)}
                      style={styles.smallButton}
                    >
                      {t("common.save")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const styles = {
  card: {
    background: "var(--surface)",
    padding: "20px",
    borderRadius: "8px",
    marginTop: "20px",
    border: "1px solid var(--border)",
    boxShadow: "none",
  },
  formGrid: {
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
  smallInput: {
    width: "80px",
    padding: "8px",
    borderRadius: "8px",
    border: "1px solid var(--border-strong)",
    background: "var(--surface-muted)",
    marginInlineEnd: "8px",
  },
  button: {
    padding: "10px 16px",
    border: "none",
    borderRadius: "8px",
    background: "var(--primary)",
    color: "white",
    cursor: "pointer",
    marginTop: "12px",
  },
  smallButton: {
    padding: "8px 12px",
    border: "none",
    borderRadius: "8px",
    background: "var(--primary)",
    color: "white",
    cursor: "pointer",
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
};

export default ClinicsPage;
