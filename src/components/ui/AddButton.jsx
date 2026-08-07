const AddButton = ({ label = "Add", icon, onClick, variant = "primary", backgroundColor, }) => {
  const variantStyle = variant === "success" ? styles.success : styles.primary;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        ...styles.button,
        ...variantStyle,
        ...(backgroundColor ? { background: backgroundColor } : {}),
      }}
    >
      {icon && <span style={styles.icon}>{icon}</span>}
      {label}
    </button>
  );
};

const styles = {
  button: {
    border: "1px solid transparent",
    padding: "10px 16px",
    borderRadius: "8px",
    color: "white",
    cursor: "pointer",
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  primary: {
    background: "var(--primary)",
  },
  success: {
    background: "var(--secondary)",
  },
  icon: {
    display: "flex",
    alignItems: "center",
  },
};

export default AddButton;
