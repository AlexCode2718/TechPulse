import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

export function useFetchList(path) {
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const reload = useCallback(() => {
    if (!path) {
      setState({ loading: false, error: null, data: null });
      return;
    }
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true }));
    api(path)
      .then((data) => {
        if (!cancelled) setState({ loading: false, error: null, data });
      })
      .catch((error) => {
        if (!cancelled) setState({ loading: false, error, data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [path]);

  useEffect(() => reload(), [reload]);
  return { ...state, reload };
}
