const PageHeader = ({ title, subtitle, action }) => {
  return (
    <div style={styles.header}>
      <div>
        <h1 style={styles.title}>{title}</h1>
        {subtitle && <p style={styles.subtitle}>{subtitle}</p>}
      </div>

      {action && <div>{action}</div>}
    </div>
  );
};

const styles = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
    marginBottom: "20px",
    flexWrap: "wrap",
  },
  title: {
    margin: 0,
    fontSize: "28px",
    fontWeight: 500,
  },
  subtitle: {
    margin: "6px 0 0",
    color: "var(--text-muted)",
  },
};

export default PageHeader;
