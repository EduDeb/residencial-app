import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '../services/api';

interface User {
  id: string;
  email: string;
  nome: string;
  role: 'admin' | 'funcionario';
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, nome: string) => Promise<void>;
  logout: () => void;
}

interface AuthResponse {
  success: boolean;
  user: User;
  token: string;
}

interface MeResponse {
  success: boolean;
  user: User;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing token on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = api.getToken();
      if (token) {
        try {
          const response = await api.get<MeResponse>('/api/auth/me');
          setUser(response.user);
        } catch {
          api.setToken(null);
        }
      }
      setIsLoading(false);
    };

    checkAuth();

    // Set up unauthorized handler
    api.setOnUnauthorized(() => {
      setUser(null);
    });
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post<AuthResponse>('/api/auth/login', {
      email,
      password,
    });

    api.setToken(response.token);
    setUser(response.user);
  };

  const register = async (email: string, password: string, nome: string) => {
    const response = await api.post<AuthResponse>('/api/auth/register', {
      email,
      password,
      nome,
    });

    api.setToken(response.token);
    setUser(response.user);
  };

  const logout = () => {
    api.setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}
