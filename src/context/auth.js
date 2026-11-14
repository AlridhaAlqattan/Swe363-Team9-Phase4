import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

// { user, signIn(email, password, remember), signOut() }
export const useAuth = () => useContext(AuthContext);
