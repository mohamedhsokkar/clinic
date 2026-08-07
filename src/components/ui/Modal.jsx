const Modal = ({ isOpen, title, children, onClose }) => {
  if (!isOpen) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2 style={styles.title}>{title}</h2>

          <button type="button" onClick={onClose} style={styles.closeButton}>
            X
          </button>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(17, 24, 39, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  modal: {
    width: "min(720px, 92vw)",
    maxHeight: "90vh",
    overflowY: "auto",
    background: "var(--surface)",
    borderRadius: "12px",
    padding: "24px",
    border: "1px solid var(--border)",
    boxShadow: "var(--shadow-elevated)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
  },
  title: {
    margin: 0,
  },
  closeButton: {
    border: "1px solid var(--border)",
    background: "var(--surface-muted)",
    color: "var(--text)",
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 600,
  },
};

export default Modal;
