import { useEffect, useState } from 'react';
import { AuthContext } from './auth.js';
import * as api from '../api/index.js';
import { clearSession, readToken, saveSession } from '../api/session.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(readToken()));
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const expired = () => { setUser(null); setError(''); setChecking(false); };
    window.addEventListener('auth:expired', expired);
    return () => window.removeEventListener('auth:expired', expired);
  }, []);

  useEffect(() => {
    if (!readToken()) return;
    const controller = new AbortController();
    api.getCurrentUser({ signal: controller.signal })
      .then((current) => { if (!controller.signal.aborted) setUser(current); })
      .catch((err) => {
        if (!controller.signal.aborted && err.status !== 401) setError(err.message);
      })
      .finally(() => { if (!controller.signal.aborted) setChecking(false); });
    return () => controller.abort();
  }, [retry]);

  async function signIn(email, password, remember, expectedRole) {
    const { token, user: current } = await api.login(email, password);
    // Validate the selected workspace before publishing the signed-in state.
    if (current.role !== expectedRole) {
      throw new api.ApiError(`This email is registered as ${current.role}. Choose that role and try again.`);
    }
    saveSession(token, current, remember);
    setUser(current);
    return current;
  }

  function signOut() {
    clearSession();
    setUser(null);
    setError('');
    setChecking(false);
  }

  if (checking) return <p role="status" className="page-width page-top">Checking your session…</p>;
  if (error) return (
    <div className="page-width page-top">
      <p role="alert">{error}</p>
      <button className="btn btn--primary" onClick={() => { setChecking(true); setError(''); setRetry((value) => value + 1); }}>Retry</button>{' '}
      <button className="btn" onClick={signOut}>Back to login</button>
    </div>
  );
  return <AuthContext.Provider value={{ user, signIn, signOut }}>{children}</AuthContext.Provider>;
}
