import { useState, useEffect } from 'react';
import { User } from '../types';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('devswap_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Error parsing stored user:', e);
      }
    }
    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem('devswap_user');
    localStorage.removeItem('firebase_token');
    setUser(null);
    // Redirect logic if necessary
  };

  return { 
    user, 
    loading, 
    logout,
    isAuthenticated: !!user,
    currentUserId: user?.id || null 
  };
};
