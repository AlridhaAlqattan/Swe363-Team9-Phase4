import { useState } from 'react';
import { AuthContext } from './auth.js';
import * as api from '../api/index.js';

const USER_KEY = 'kfupm-admin-user';
const TOKEN_KEY = 'kfupm-admin-token';

function readStored(remember) {
  try {
    const raw = (remember ? localStorage : sessionStorage).getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStored(true) || readStored(false));

  async function signIn(email, password, remember) {
    const { token, user: u } = await api.login(email, password);
    const storage = remember ? localStorage : sessionStorage;
    try {
      storage.setItem(USER_KEY, JSON.stringify(u));
      storage.setItem(TOKEN_KEY, token);
    } catch {
      /* storage blocked — stay signed in for this tab only */
    }
    setUser(u);
    return u;
  }

  function signOut() {
    try {
      [localStorage, sessionStorage].forEach((s) => {
        s.removeItem(USER_KEY);
        s.removeItem(TOKEN_KEY);
      });
    } catch {
      /* ignore */
    }
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, signIn, signOut }}>{children}</AuthContext.Provider>;
}
