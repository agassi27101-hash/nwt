import { useState, useEffect } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // plaintext for demo purposes (no real backend)
  role: 'admin' | 'employee';
  avatar?: string; // initials-based
}

const STORAGE_KEY = 'officenoc_current_user';
const USERS_STORAGE_KEY = 'officenoc_users';

// Default pre-seeded user accounts
const DEFAULT_USERS: User[] = [
  {
    id: 'user-admin-1',
    name: 'Admin User',
    email: 'admin@officenoc.net',
    password: 'admin123',
    role: 'admin',
    avatar: 'AU'
  },
  {
    id: 'user-emp-1',
    name: 'John Smith',
    email: 'john@officenoc.net',
    password: 'employee123',
    role: 'employee',
    avatar: 'JS'
  },
  {
    id: 'user-emp-2',
    name: 'Sara Lee',
    email: 'sara@officenoc.net',
    password: 'employee123',
    role: 'employee',
    avatar: 'SL'
  }
];

/** Load users from localStorage, seeding defaults on first run */
export function loadUsers(): User[] {
  try {
    const stored = localStorage.getItem(USERS_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as User[];
    }
  } catch {
    // ignore
  }
  // Seed defaults on first run
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
  return DEFAULT_USERS;
}

/** Persist users list to localStorage */
export function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

/** Attempt login — returns matched User or null */
export function login(email: string, password: string): User | null {
  const users = loadUsers();
  const match = users.find(
    u => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password
  );
  if (match) {
    // Persist session (without password in session for cleanliness)
    const session = { ...match };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    return session;
  }
  return null;
}

/** Load current session from localStorage */
export function loadSession(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as User;
  } catch {
    // ignore
  }
  return null;
}

/** Clear current session */
export function logout(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/** React hook — provides current user and auth helpers */
export function useAuth() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => loadSession());

  // Keep state in sync if another tab logs in/out
  useEffect(() => {
    const handler = () => setCurrentUser(loadSession());
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const handleLogin = (email: string, password: string): boolean => {
    const user = login(email, password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
  };

  return {
    currentUser,
    isAdmin: currentUser?.role === 'admin',
    isEmployee: currentUser?.role === 'employee',
    login: handleLogin,
    logout: handleLogout
  };
}
