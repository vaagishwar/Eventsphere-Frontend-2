import { startTransition, createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('eventsphere_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('eventsphere_token') || null);
  const [loading, setLoading] = useState(true);

  // Validate session on mount
  useEffect(() => {
    const clearSession = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener('eventsphere:unauthorized', clearSession);
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('eventsphere_token');
      if (storedToken) {
        try {
          const res = await authApi.getMe();
          if (res?.data?.user) {
            setUser(res.data.user);
            localStorage.setItem('eventsphere_user', JSON.stringify(res.data.user));
          }
        } catch {
          // Token expired or invalid
          setUser(null);
          setToken(null);
          localStorage.removeItem('eventsphere_token');
          localStorage.removeItem('eventsphere_user');
        }
      }
      setLoading(false);
    };

    checkAuth();
    return () => window.removeEventListener('eventsphere:unauthorized', clearSession);
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    if (res?.data) {
      const { user: userData, token: userToken } = res.data;
      setUser(userData);
      setToken(userToken);
      if (userToken) {
        localStorage.setItem('eventsphere_token', userToken);
      }
      localStorage.setItem('eventsphere_user', JSON.stringify(userData));
      return userData;
    }
    return null;
  };

  const register = async (name, email, password, role) => {
    const res = await authApi.register({ name, email, password, role });
    return res;
  };

  const verifyOtp = async (email, otp) => {
    const res = await authApi.verifyOtp({ email, otp });
    const verifiedUser = res?.data?.user;
    const verifiedToken = res?.data?.token;
    if (verifiedUser && verifiedToken) {
      setUser(verifiedUser);
      setToken(verifiedToken);
      localStorage.setItem('eventsphere_token', verifiedToken);
      localStorage.setItem('eventsphere_user', JSON.stringify(verifiedUser));
    } else {
      throw new Error('Verification succeeded but no session was returned. Please sign in.');
    }
    return res;
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authApi.logout();
    } catch {
      // Continue even if server logout error
    } finally {
      // Clear the session in the same transition as the public route change.
      startTransition(() => {
        setUser(null);
        setToken(null);
        setLoading(false);
      });
      localStorage.removeItem('eventsphere_token');
      localStorage.removeItem('eventsphere_user');
    }
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('eventsphere_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        verifyOtp,
        logout,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
