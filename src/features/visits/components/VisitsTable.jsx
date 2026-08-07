import { useLanguage } from "../../../context/LanguageContext";

const VisitsTable = ({
  visits = [],
  loading = false,
  emptyMessage = "No visits found.",
  onVisitClick,
}) => {
  const { t, formatDateTime } = useLanguage();

  if (loading) {
    return <p>{t("common.loading")}</p>;
  }

  if (visits.length === 0) {
    return <p>{emptyMessage}</p>;
  }

  return (
    <div className="table-scroll">
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>{t("common.date")}</th>
            <th style={styles.th}>{t("common.patient")}</th>
            <th style={styles.th}>{t("visits.type")}</th>
            <th style={styles.th}>{t("visits.paid")}</th>
            <th style={styles.th}>{t("common.status")}</th>
          </tr>
        </thead>

        <tbody>
          {visits.map((visit) => {
            const statusStyle = styles.statusPills[visit.status] || styles.statusPills.booked;
            const rowStyle = {
              ...(styles.statusRows[visit.status] || {}),
              ...(onVisitClick ? styles.clickableRow : {}),
            };
            const handleRowClick = () => {
              onVisitClick?.(visit);
            };
            const handleRowKeyDown = (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleRowClick();
              }
            };

            return (
              <tr
                key={visit._id}
                onClick={handleRowClick}
                onKeyDown={handleRowKeyDown}
                tabIndex={onVisitClick ? 0 : undefined}
                role={onVisitClick ? "button" : undefined}
                style={rowStyle}
              >
                <td style={styles.td}>
                  {formatDateTime(visit.visitDate)}
                </td>

                <td style={styles.td}>
                  {visit.patientId?.name || "-"}
                </td>

                <td style={styles.td}>
                  {visit.visitType}
                </td>

                <td style={styles.td}>
                  {visit.paidAmount}
                </td>

                <td style={styles.td}>
                  <span style={{ ...styles.statusPill, ...statusStyle }}>
                    <span style={{ ...styles.statusDot, background: statusStyle.color }} />
                    {t(`visits.statuses.${visit.status}`)}
                  </span>
                </td>
              </tr>
            );
          })}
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
  clickableRow: {
    cursor: "pointer",
  },
  statusRows: {
    booked: {
      background: "var(--surface)",
      borderInlineStart: "4px solid var(--text-muted)",
    },
    paid: {
      background: "#fbfdff",
      borderInlineStart: "4px solid var(--primary)",
    },
    done: {
      background: "#fbfffd",
      borderInlineStart: "4px solid var(--secondary)",
    },
    cancelled: {
      background: "#fffafa",
      borderInlineStart: "4px solid var(--danger)",
    },
  },
  statusPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 500,
    textTransform: "capitalize",
  },
  statusDot: {
    width: "7px",
    height: "7px",
    borderRadius: "999px",
  },
  statusPills: {
    booked: {
      background: "var(--warning-soft)",
      color: "var(--warning)",
    },
    paid: {
       background: "var(--primary-soft)",
      color: "var(--primary)",
    },
    done: {
      background: "var(--secondary-soft)",
      color: "var(--secondary)",
    },
    cancelled: {
      background: "var(--danger-soft)",
      color: "var(--danger)",
    },
  },
};

export default VisitsTable;
