import { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const rawUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    const user = rawUser ? JSON.parse(rawUser) : null;
    return {
      user,
      token: token || null,
      role: user?.role || null,
    };
  } catch {
    return { user: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const initial = readStoredAuth();
  const [user, setUser] = useState(initial.user);
  const [token, setToken] = useState(initial.token);
  const [role, setRole] = useState(initial.role);

  const login = useCallback((userData, authToken) => {
    const userRole = userData?.role || null;
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setToken(authToken);
    setRole(userRole);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
    setRole(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
