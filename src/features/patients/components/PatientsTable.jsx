import {Mars, Venus} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../../context/LanguageContext";

const PatientsTable = ({ patients = [], loading = false }) => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    if (loading) return <p>{t("common.loading")}</p>;

    if (patients.length === 0) return <p>{t("patients.noPatients")}</p>;

    return (
        <div className="table-scroll">
            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>{t("common.patient")}</th>
                        <th style={styles.th}>{t("common.phone")}</th>
                        <th style={styles.th}>{t("common.gender")}</th>
                        <th style={styles.th}>{t("common.occupation")}</th>
                        <th style={styles.th}>{t("common.status")}</th>
                    </tr>
                </thead>

                <tbody>
                    {patients.map((patient) => (
                        <tr key={patient._id} onClick={() => navigate(`/patients/${patient._id}`)} style={styles.row}>
                            <td style={styles.td}>
                                <div style={styles.patientCell}>
                                    <div style={styles.avatar}>{getInitials(patient.name)}</div>
                                    <div>
                                        <div style={styles.patientName}>{patient.name}</div>
                                        <div style={styles.genderIcon}>
                                            {patient.gender === "male" ? <Mars size={14} color="var(--primary)" /> : patient.gender === "female" ? <Venus size={14} color="var(--danger)" /> : null}
                                            <span>{patient.gender ? t(`common.${patient.gender}`) : t("common.unknown")}</span>
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td style={styles.td}>{patient.phone}</td>
                            <td style={styles.td}>{patient.gender ? t(`common.${patient.gender}`) : "-"}</td>
                            <td style={styles.td}>{patient.occupation || "-"}</td>
                            <td style={styles.td}>
                                <span style={{ ...styles.statusPill, ...(patient.isActive ? styles.activePill : styles.inactivePill) }}>
                                    {patient.isActive ? t("common.active") : t("common.inactive")}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const styles = {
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
    row: {
        cursor: "pointer",
    },
    patientCell: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
    },
    avatar: {
        width: "36px",
        height: "36px",
        borderRadius: "999px",
        background: "linear-gradient(135deg, var(--primary), var(--secondary))",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "12px",
        fontWeight: 600,
        flexShrink: 0,
    },
    patientName: {
        fontWeight: 500,
        color: "var(--text-h)",
    },
    genderIcon: {
        display: "flex",
        alignItems: "center",
        gap: "4px",
        color: "var(--text-muted)",
        fontSize: "12px",
        marginTop: "2px",
    },
    statusPill: {
        display: "inline-flex",
        alignItems: "center",
        borderRadius: "999px",
        padding: "4px 10px",
        fontSize: "12px",
        fontWeight: 500,
    },
    activePill: {
        background: "var(--secondary-soft)",
        color: "var(--secondary)",
    },
    inactivePill: {
        background: "var(--danger-soft)",
        color: "var(--danger)",
    },
};

const getInitials = (name = "") =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase() || "P";

export default PatientsTable;
