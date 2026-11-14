import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// Reads a one-time message passed with navigate(path, { state: { flash } })
// and clears it from history so it does not reappear on refresh.
export function useFlash() {
  const location = useLocation();
  const navigate = useNavigate();
  const [flash, setFlash] = useState(() => location.state?.flash || null);

  useEffect(() => {
    if (location.state?.flash) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  return [flash, setFlash];
}
