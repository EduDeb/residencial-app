// Mock Authentication Service - works without backend
// Stores users in localStorage for demo purposes

interface User {
  id: string;
  email: string;
  nome: string;
  role: 'admin' | 'funcionario';
  password: string;
}

interface AuthResponse {
  success: boolean;
  user: Omit<User, 'password'>;
  token: string;
}

const USERS_KEY = 'residencial_users';
const CURRENT_USER_KEY = 'residencial_current_user';

// Default demo users
const defaultUsers: User[] = [
  {
    id: '1',
    email: 'admin@residencial.com',
    nome: 'Administrador',
    role: 'admin',
    password: 'admin123',
  },
  {
    id: '2',
    email: 'demo@residencial.com',
    nome: 'Usuário Demo',
    role: 'admin',
    password: 'demo123',
  },
];

function getUsers(): User[] {
  const stored = localStorage.getItem(USERS_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  // Initialize with default users
  localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
  return defaultUsers;
}

function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function generateToken(): string {
  return 'mock_token_' + Math.random().toString(36).substring(2, 15);
}

function sanitizeUser(user: User): Omit<User, 'password'> {
  const { password, ...safeUser } = user;
  return safeUser;
}

export const mockAuth = {
  async login(email: string, password: string): Promise<AuthResponse> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    if (user.password !== password) {
      throw new Error('Senha incorreta');
    }

    const token = generateToken();
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ user: sanitizeUser(user), token }));

    return {
      success: true,
      user: sanitizeUser(user),
      token,
    };
  },

  async register(email: string, password: string, nome: string): Promise<AuthResponse> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const users = getUsers();

    // Check if email already exists
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('Este email já está cadastrado');
    }

    // Validate password
    if (password.length < 6) {
      throw new Error('A senha deve ter pelo menos 6 caracteres');
    }

    // Create new user
    const newUser: User = {
      id: Date.now().toString(),
      email,
      nome,
      role: 'admin',
      password,
    };

    users.push(newUser);
    saveUsers(users);

    const token = generateToken();
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ user: sanitizeUser(newUser), token }));

    return {
      success: true,
      user: sanitizeUser(newUser),
      token,
    };
  },

  async getCurrentUser(): Promise<{ user: Omit<User, 'password'>; token: string } | null> {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    return null;
  },

  logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getToken(): string | null {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    if (stored) {
      const { token } = JSON.parse(stored);
      return token;
    }
    return null;
  },
};
