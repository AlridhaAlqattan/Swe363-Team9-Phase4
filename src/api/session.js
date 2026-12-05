const TOKEN_KEY = 'kfupm-admin-token';
const USER_KEY = 'kfupm-admin-user';
let memoryToken = null;

export function readToken() {
  if (memoryToken) return memoryToken;
  for (const name of ['localStorage', 'sessionStorage']) {
    try {
      const token = window[name].getItem(TOKEN_KEY);
      if (token) return token;
    } catch { /* Storage can be disabled by the browser. */ }
  }
  return null;
}

export function clearSession() {
  memoryToken = null;
  for (const name of ['localStorage', 'sessionStorage']) {
    try {
      window[name].removeItem(TOKEN_KEY);
      window[name].removeItem(USER_KEY);
    } catch { /* Keep the in-memory session usable when storage is blocked. */ }
  }
}

export function saveSession(token, user, remember) {
  // Remove any previous account from BOTH stores before choosing the new one.
  clearSession();
  memoryToken = token;
  try {
    const storage = remember ? window.localStorage : window.sessionStorage;
    storage.setItem(TOKEN_KEY, token);
    storage.setItem(USER_KEY, JSON.stringify(user));
  } catch { /* The token remains available for this tab. */ }
}
