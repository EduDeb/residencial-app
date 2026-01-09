import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { mockAuth } from '../services/mockAuth';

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

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const session = await mockAuth.getCurrentUser();
        if (session) {
          setUser(session.user);
        }
      } catch {
        // No valid session
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await mockAuth.login(email, password);
    setUser(response.user);
  };

  const register = async (email: string, password: string, nome: string) => {
    const response = await mockAuth.register(email, password, nome);
    setUser(response.user);
  };

  const logout = () => {
    mockAuth.logout();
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
