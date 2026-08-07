import { useEffect, useRef, useState } from "react";
import { getPatients } from "../api/patientApi";

const usePatientSearch = ({
  initialQuery = "",
  enabled = true,
  minSearchLength = 1,
  debounceMs = 300,
  maxResults = null,
  searchOnEmpty = false,
} = {}) => {
  const requestIdRef = useRef(0);

  const [query, setQuery] = useState(initialQuery);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const trimmedQuery = query.trim();
    const shouldSearch =
      enabled && (trimmedQuery.length >= minSearchLength || (searchOnEmpty && trimmedQuery.length === 0));
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    const timeoutId = window.setTimeout(async () => {
      if (!shouldSearch) {
        setPatients([]);
        setLoading(false);
        setError("");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const data = await getPatients(trimmedQuery);

        if (requestIdRef.current !== requestId) return;

        setPatients(maxResults ? data.slice(0, maxResults) : data);
      } catch (err) {
        if (requestIdRef.current !== requestId) return;

        setPatients([]);
        setError(err.response?.data?.message || "Failed to search patients");
      } finally {
        if (requestIdRef.current === requestId) {
          setLoading(false);
        }
      }
    }, debounceMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [debounceMs, enabled, maxResults, minSearchLength, query, searchOnEmpty]);

  const clear = () => {
    setQuery("");
    setPatients([]);
    setError("");
  };

  return {
    query,
    setQuery,
    patients,
    setPatients,
    loading,
    error,
    clear,
  };
};

export default usePatientSearch;
