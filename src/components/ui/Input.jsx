const Input = ({ type = "text", ...props }) => {
  return <input type={type} {...props} style={{ ...styles.input, ...(props.style || {}) }} />;
};

const styles = {
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid var(--border-strong)",
    background: "var(--surface-muted)",
    color: "var(--text)",
    outlineColor: "var(--primary)",
  },
};

export default Input;
