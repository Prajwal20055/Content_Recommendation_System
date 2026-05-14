// ============================================
// useFetch Hook – QuizIQ
// ============================================
import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Generic data-fetching hook with loading, error, and refetch support
 * @param {Function} fetchFn  - async function that returns data
 * @param {Array}    deps     - dependency array to re-trigger fetch
 * @param {boolean}  immediate - whether to fetch immediately on mount
 */
const useFetch = (fetchFn, deps = [], immediate = true) => {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError]     = useState(null);

  // Track mounted state to prevent state updates after unmount
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const execute = useCallback(async (...args) => {
    if (!mounted.current) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn(...args);
      if (mounted.current) setData(result);
      return result;
    } catch (err) {
      if (mounted.current) {
        const msg = err?.message || err?.detail || 'Something went wrong';
        setError(msg);
      }
      throw err;
    } finally {
      if (mounted.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (immediate) execute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [execute]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, refetch: execute, reset };
};

export default useFetch;
