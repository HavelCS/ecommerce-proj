import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get('/api/user');
      setUser(res.data);
      return res.data;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (token) {
      validateToken();
    } else {
      setLoading(false);
    }
  }, []);

  const validateToken = async () => {
    try {
      const res = await api.post('/tokenIsValid');
      if (res.data === true) {
        const userRes = await api.get('/api/user');
        setUser(userRes.data);
      } else {
        logout();
      }
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await api.post('/api/signin', { email, password });
    const data = res.data;
    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data);
    return data;
  };

  const signup = async (name, email, password) => {
    await api.post('/api/signup', { name, email, password });
  };

  const adminSignup = async (name, email, password) => {
    await api.post('/api/signup', { name, email, password, type: 'admin' });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
  };

  const addToCart = async (product) => {
    const res = await api.post('/api/add-to-cart', { id: product._id });
    await refreshUser();
    return res.data;
  };

  const removeFromCart = async (productId) => {
    const res = await api.delete(`/api/remove-from-cart/${productId}`);
    await refreshUser();
    return res.data;
  };

  const cartCount = user?.cart?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <AuthContext.Provider value={{
      user, token, loading, login, signup, adminSignup, logout,
      refreshUser, addToCart, removeFromCart, cartCount,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
