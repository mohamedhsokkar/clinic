import { Search, X } from "lucide-react";
import { useEffect, useRef } from "react";
import usePatientSearch from "../../hooks/usePatientSearch";
import { useLanguage } from "../../context/LanguageContext";

const PatientSearchInput = ({
  onResults,
  onLoadingChange,
  onErrorChange,
  onSearchChange,
  placeholder = "Search patients by name or phone",
  disabled = false,
  minSearchLength = 1,
  debounceMs = 300,
  searchOnEmpty = true,
  style,
}) => {
  const inputRef = useRef(null);
  const { t } = useLanguage();
  const { query, setQuery, patients, loading, error, clear } = usePatientSearch({
    enabled: !disabled,
    minSearchLength,
    debounceMs,
    searchOnEmpty,
  });

  useEffect(() => {
    onResults?.(patients);
  }, [onResults, patients]);

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  useEffect(() => {
    onErrorChange?.(error);
  }, [error, onErrorChange]);

  useEffect(() => {
    onSearchChange?.(query);
  }, [onSearchChange, query]);

  const handleClear = () => {
    clear();
    inputRef.current?.focus();
  };

  return (
    <div style={{ ...styles.wrapper, ...(style || {}) }}>
      <Search size={18} style={styles.searchIcon} />

      <input
        ref={inputRef}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        style={styles.input}
      />

      {query && !disabled && (
        <button
          type="button"
          aria-label={t("common.clearPatientSearch")}
          onClick={handleClear}
          style={styles.clearButton}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

const styles = {
  wrapper: {
    position: "relative",
    width: "100%",
  },
  searchIcon: {
    position: "absolute",
    insetInlineStart: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "var(--text-muted)",
    pointerEvents: "none",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 38px",
    borderRadius: "8px",
    border: "1px solid var(--border-strong)",
    background: "var(--surface-muted)",
    color: "var(--text)",
    outline: "none",
  },
  clearButton: {
    position: "absolute",
    insetInlineEnd: "8px",
    top: "50%",
    transform: "translateY(-50%)",
    width: "28px",
    height: "28px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    border: "none",
    borderRadius: "6px",
    background: "transparent",
    color: "var(--text-muted)",
    cursor: "pointer",
  },
};

export default PatientSearchInput;
