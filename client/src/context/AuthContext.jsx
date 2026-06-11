import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('matrimony_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      localStorage.setItem('matrimony_token', token);
      fetchUserProfile();
    } else {
      localStorage.removeItem('matrimony_token');
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/profiles/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      
      // We parse the token to get ID, Mobile, Role
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(window.atob(base64));

      setUser({
        id: payload.id,
        mobile: payload.mobile,
        role: payload.role,
        is_premium: payload.role === 'admin' ? 1 : (data.profile ? data.profile.is_premium : 0),
        has_profile: data.has_profile,
        profileId: data.profile ? data.profile.id : null,
        full_name: data.profile ? data.profile.full_name : ''
      });
    } catch (error) {
      console.error('Failed to load user profile session:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('matrimony_token');
  };

  const updateHasProfile = (hasProfile, profileId) => {
    setUser((prev) => prev ? { ...prev, has_profile: hasProfile, profileId } : null);
  };

  const updatePremiumStatus = (isPremium) => {
    setUser((prev) => prev ? { ...prev, is_premium: isPremium ? 1 : 0 } : null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateHasProfile, updatePremiumStatus, fetchUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
