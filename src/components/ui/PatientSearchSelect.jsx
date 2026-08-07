import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import usePatientSearch from "../../hooks/usePatientSearch";
import { useLanguage } from "../../context/LanguageContext";

const PatientSearchSelect = ({
  value = null,
  selectedPatient = null,
  onChange,
  placeholder = "Search patient by name or phone",
  disabled = false,
  required = false,
  minSearchLength = 1,
  debounceMs = 300,
  maxResults = 8,
  style,
}) => {
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const { t } = useLanguage();

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const selectedLabel = useMemo(() => {
    if (!selectedPatient) return "";

    return [selectedPatient.name, selectedPatient.phone].filter(Boolean).join(" - ");
  }, [selectedPatient]);

  const { query, setQuery, patients, setPatients, loading, error, clear } = usePatientSearch({
    enabled: !disabled && !selectedPatient,
    minSearchLength,
    debounceMs,
    maxResults,
  });

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      if (selectedLabel) {
        setQuery(selectedLabel);
      } else if (!value) {
        setQuery("");
      }
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [selectedLabel, setQuery, value]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      if (selectedLabel) {
        setPatients([]);
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [selectedLabel, setPatients, value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      if (query.trim().length >= minSearchLength && selectedLabel !== query) {
        setIsOpen(true);
        setHighlightedIndex(patients.length > 0 ? 0 : -1);
      }
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [minSearchLength, patients.length, query, selectedLabel]);

  const handleInputChange = (event) => {
    const nextQuery = event.target.value;

    setQuery(nextQuery);
    setIsOpen(true);
    setHighlightedIndex(-1);

    if (value || selectedPatient) {
      onChange?.(null);
    }
  };

  const handleSelect = (patient) => {
    setQuery([patient.name, patient.phone].filter(Boolean).join(" - "));
    setIsOpen(false);
    setPatients([]);
    setHighlightedIndex(-1);
    onChange?.(patient);
  };

  const handleClear = () => {
    clear();
    setIsOpen(false);
    setHighlightedIndex(-1);
    onChange?.(null);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (!isOpen && (event.key === "ArrowDown" || event.key === "Enter")) {
      setIsOpen(true);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, patients.length - 1));
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
      return;
    }

    if (event.key === "Enter" && isOpen && highlightedIndex >= 0) {
      event.preventDefault();
      handleSelect(patients[highlightedIndex]);
      return;
    }

    if (event.key === "Escape") {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  };

  const shouldShowDropdown = isOpen && !disabled && query.trim().length >= minSearchLength;

  return (
    <div ref={wrapperRef} style={{ ...styles.wrapper, ...(style || {}) }}>
      <Search size={18} style={styles.searchIcon} />

      <input
        ref={inputRef}
        value={query}
        onChange={handleInputChange}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        required={required && !value}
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

      {shouldShowDropdown && (
        <div style={styles.dropdown}>
          {loading && <div style={styles.message}>{t("common.searching")}</div>}

          {!loading && error && <div style={styles.error}>{error}</div>}

          {!loading && !error && patients.length === 0 && (
            <div style={styles.message}>{t("patients.noPatients")}</div>
          )}

          {!loading &&
            !error &&
            patients.map((patient, index) => (
              <button
                key={patient._id}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => handleSelect(patient)}
                onMouseEnter={() => setHighlightedIndex(index)}
                style={{
                  ...styles.option,
                  ...(index === highlightedIndex ? styles.highlightedOption : {}),
                }}
              >
                <span style={styles.patientName}>{patient.name}</span>
                <span style={styles.patientPhone}>{patient.phone || "-"}</span>
              </button>
            ))}
        </div>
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
  dropdown: {
    position: "absolute",
    zIndex: 50,
    top: "calc(100% + 6px)",
    insetInlineStart: 0,
    insetInlineEnd: 0,
    maxHeight: "280px",
    overflowY: "auto",
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    boxShadow: "0 12px 28px rgba(15, 23, 42, 0.14)",
  },
  option: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    padding: "10px 12px",
    border: "none",
    background: "var(--surface)",
    textAlign: "start",
    cursor: "pointer",
  },
  highlightedOption: {
    background: "var(--primary-soft)",
  },
  patientName: {
    color: "var(--text-h)",
    fontWeight: 600,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  patientPhone: {
    flexShrink: 0,
    color: "var(--text-muted)",
    fontSize: "13px",
  },
  message: {
    padding: "10px 12px",
    color: "var(--text-muted)",
  },
  error: {
    padding: "10px 12px",
    color: "#b91c1c",
  },
};

export default PatientSearchSelect;
