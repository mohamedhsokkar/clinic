import { useLanguage } from "../../../context/LanguageContext";

const PatientVisitsTable = ({ visits = [], loading = false }) => {
  const { formatDateTime } = useLanguage();

  if (loading) return <p>Loading visits...</p>;
  if (visits.length === 0) return <p>No visits found for this patient.</p>;

  return (
    <table style={styles.table}>
      <thead>
        <tr>
          <th style={styles.th}>Date</th>
          <th style={styles.th}>Type</th>
          <th style={styles.th}>Price</th>
          <th style={styles.th}>Paid</th>
          <th style={styles.th}>Diagnosis</th>
          <th style={styles.th}>Treatment</th>
          <th style={styles.th}>Status</th>
        </tr>
      </thead>

      <tbody>
        {visits.map((visit) => (
          <tr key={visit._id}>
            <td style={styles.td}>{formatDateTime(visit.visitDate)}</td>
            <td style={styles.td}>{visit.visitType}</td>
            <td style={styles.td}>{visit.price}</td>
            <td style={styles.td}>{visit.paidAmount}</td>
            <td style={styles.td}>{visit.diagnosis || "-"}</td>
            <td style={styles.td}>{visit.treatment || "-"}</td>
            <td style={styles.td}>{visit.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const styles = {
  table: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", borderBottom: "1px solid #e5e7eb", padding: "10px" },
  td: { borderBottom: "1px solid #f3f4f6", padding: "10px", verticalAlign: "top" },
};

export default PatientVisitsTable;
