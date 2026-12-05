import { useCallback, useEffect, useState } from 'react';

// Pass a stable loader (module function or useCallback). Discard obsolete requests.
export function useRemoteData(loader) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => {
    setLoading(true);
    setError('');
    setVersion((value) => value + 1);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    loader(controller.signal)
      .then((value) => { if (!controller.signal.aborted) setData(value); })
      .catch((err) => { if (!controller.signal.aborted) setError(err.message || 'Could not load reports.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [loader, version]);
  return { data, setData, loading, error, reload };
}
