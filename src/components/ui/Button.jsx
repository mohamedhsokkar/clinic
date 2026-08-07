const Button = ({ children, variant = "primary", ...props }) => {
  return (
    <button
      {...props}
      style={{
        ...styles.base,
        ...(variant === "danger" ? styles.danger : styles.primary),
        ...(props.style || {}),
      }}
    >
      {children}
    </button>
  );
};

const styles = {
  base: {
    padding: "10px 16px",
    border: "1px solid transparent",
    borderRadius: "8px",
    color: "white",
    cursor: "pointer",
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },
  primary: {
    background: "var(--primary)",
  },
  danger: {
    background: "var(--danger)",
  },
};

export default Button;
