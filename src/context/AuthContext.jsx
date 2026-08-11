import { createContext, useContext, useState, useCallback } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getUser());

  const login = useCallback(async (nickname, password) => {
    const data = await authService.login(nickname, password);
    setUser({ nickname: data.nickname, name: data.name, roles: data.roles ?? [] });
    return data;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const isAdmin = Boolean(user?.roles?.includes('ADMIN'));

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: Boolean(user), isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
