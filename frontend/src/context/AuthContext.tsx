import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUserAvatar: (avatarUrl: string) => void;
  isAuthenticated: boolean;
  isGuest: boolean;
  guestRole: UserRole | null;
  enterGuestMode: (role: UserRole) => void;
  exitGuestMode: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('agrismart_token'));
  const [isGuest, setIsGuest] = useState<boolean>(localStorage.getItem('agrismart_guest_mode') === 'true');
  const [guestRole, setGuestRole] = useState<UserRole | null>(
    (localStorage.getItem('agrismart_guest_role') as UserRole) || null
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('agrismart_user');
    const savedToken = localStorage.getItem('agrismart_token');

    if (savedToken && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setToken(savedToken);
        setIsGuest(false);
        setGuestRole(null);
        localStorage.removeItem('agrismart_guest_mode');
        if (parsed.district) {
          localStorage.setItem('agrismart_user_district', parsed.district);
        }
      } catch (e) {
        localStorage.removeItem('agrismart_token');
        localStorage.removeItem('agrismart_user');
        localStorage.removeItem('agrismart_user_district');
      }
    }
    setIsLoading(false);
  }, []);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    setIsGuest(false);
    setGuestRole(null);
    localStorage.removeItem('agrismart_guest_mode');
    localStorage.removeItem('agrismart_guest_role');
    localStorage.setItem('agrismart_token', newToken);
    localStorage.setItem('agrismart_user', JSON.stringify(newUser));
    if (newUser.district) {
      localStorage.setItem('agrismart_user_district', newUser.district);
    }
    if (newUser.preferredLanguage) {
      localStorage.setItem('agrismart_lang', newUser.preferredLanguage);
      window.dispatchEvent(new CustomEvent('agrismart_language_change', { detail: newUser.preferredLanguage }));
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setIsGuest(false);
    setGuestRole(null);
    localStorage.removeItem('agrismart_token');
    localStorage.removeItem('agrismart_user');
    localStorage.removeItem('agrismart_user_district');
    localStorage.removeItem('agrismart_guest_mode');
    localStorage.removeItem('agrismart_guest_role');
  };

  const enterGuestMode = (role: UserRole) => {
    setIsGuest(true);
    setGuestRole(role);
    localStorage.setItem('agrismart_guest_mode', 'true');
    localStorage.setItem('agrismart_guest_role', role);
    localStorage.setItem('agrismart_selected_role', role);
  };

  const exitGuestMode = () => {
    setIsGuest(false);
    setGuestRole(null);
    localStorage.removeItem('agrismart_guest_mode');
    localStorage.removeItem('agrismart_guest_role');
  };

  const updateUserAvatar = (avatarUrl: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, avatarUrl };
      localStorage.setItem('agrismart_user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        updateUserAvatar,
        isAuthenticated: !!user,
        isGuest: !user && isGuest,
        guestRole,
        enterGuestMode,
        exitGuestMode,
        isLoading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
