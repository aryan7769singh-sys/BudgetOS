import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, teamAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('budgetos_token');
      const savedUser = localStorage.getItem('budgetos_user');
      
      if (token && savedUser) {
        setUser(JSON.parse(savedUser));
        // Fetch fresh team data
        try {
          const { data } = await teamAPI.getMyTeam();
          setTeam(data);
        } catch (err) {
          console.error('Failed to fetch team:', err);
        }
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem('budgetos_token', data.token);
    localStorage.setItem('budgetos_user', JSON.stringify(data));
    setUser(data);
    if (data.team) setTeam(data.team);
    return data;
  };

  const register = async (formData) => {
    const { data } = await authAPI.register(formData);
    localStorage.setItem('budgetos_token', data.token);
    localStorage.setItem('budgetos_user', JSON.stringify(data));
    setUser(data);
    if (data.team) setTeam(data.team);
    return data;
  };

  const joinTeam = async (formData) => {
    const { data } = await authAPI.joinTeam(formData);
    localStorage.setItem('budgetos_token', data.token);
    localStorage.setItem('budgetos_user', JSON.stringify(data));
    setUser(data);
    if (data.team) setTeam(data.team);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('budgetos_token');
    localStorage.removeItem('budgetos_user');
    setUser(null);
    setTeam(null);
  };

  const refreshTeam = async () => {
    try {
      const { data } = await teamAPI.getMyTeam();
      setTeam(data);
    } catch (err) {
      console.error('Failed to refresh team:', err);
    }
  };

  return (
    <AuthContext.Provider value={{
      user, team, loading,
      login, register, joinTeam, logout, refreshTeam, setTeam
    }}>
      {children}
    </AuthContext.Provider>
  );
};
