const ChartCard = ({ title, children }) => {
  return (
    <div style={styles.card}>
      {title && <h3 style={styles.title}>{title}</h3>}
      {children}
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
  title: {
    marginTop: 0,
    fontWeight: 500,
  },
};

export default ChartCard;
