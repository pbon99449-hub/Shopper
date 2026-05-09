import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

const USERS_STORAGE_KEY = "shopper-users";
const LOCAL_SESSION_KEY = "shopper-auth-session";
const TEMP_SESSION_KEY = "shopper-auth-session-temp";

const DEMO_USER = {
  id: "demo-user",
  fullName: "Ariana Blake",
  email: "demo@shopper.com",
  phone: "+1 555 010 2026",
  password: "Shopper123!",
  createdAt: "2026-01-01T00:00:00.000Z",
};

function pause(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function sanitizeUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

function getStoredUsers() {
  if (typeof window === "undefined") {
    return [DEMO_USER];
  }

  try {
    const rawUsers = window.localStorage.getItem(USERS_STORAGE_KEY);

    if (!rawUsers) {
      return [DEMO_USER];
    }

    const parsedUsers = JSON.parse(rawUsers);
    return Array.isArray(parsedUsers) && parsedUsers.length ? parsedUsers : [DEMO_USER];
  } catch {
    return [DEMO_USER];
  }
}

function getStoredSession() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const tempSession = window.sessionStorage.getItem(TEMP_SESSION_KEY);
    const localSession = window.localStorage.getItem(LOCAL_SESSION_KEY);
    const savedSession = tempSession || localSession;

    return savedSession ? JSON.parse(savedSession) : null;
  } catch {
    return null;
  }
}

function saveSession(user, remember) {
  window.sessionStorage.removeItem(TEMP_SESSION_KEY);
  window.localStorage.removeItem(LOCAL_SESSION_KEY);

  if (!user) {
    return;
  }

  const storageKey = remember ? LOCAL_SESSION_KEY : TEMP_SESSION_KEY;
  const storage = remember ? window.localStorage : window.sessionStorage;
  storage.setItem(storageKey, JSON.stringify(user));
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(getStoredUsers);
  const [currentUser, setCurrentUser] = useState(getStoredSession);

  const persistUsers = (nextUsers) => {
    setUsers(nextUsers);
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers));
  };

  const register = async ({ fullName, email, phone, password }) => {
    await pause(700);

    const normalizedEmail = email.trim().toLowerCase();
    const cleanedName = fullName.trim();
    const cleanedPhone = phone.trim();

    const existingUser = users.find((user) => user.email.toLowerCase() === normalizedEmail);

    if (existingUser) {
      throw new Error("An account with this email already exists.");
    }

    const newUser = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `user-${Date.now()}`,
      fullName: cleanedName,
      email: normalizedEmail,
      phone: cleanedPhone,
      password,
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [newUser, ...users];
    const safeUser = sanitizeUser(newUser);

    persistUsers(nextUsers);
    setCurrentUser(safeUser);
    saveSession(safeUser, true);

    return safeUser;
  };

  const login = async ({ email, password, remember }) => {
    await pause(600);

    const normalizedEmail = email.trim().toLowerCase();
    const matchedUser = users.find((user) => user.email.toLowerCase() === normalizedEmail);

    if (!matchedUser) {
      throw new Error("No account was found with that email address.");
    }

    if (matchedUser.password !== password) {
      throw new Error("Incorrect password. Please try again.");
    }

    const safeUser = sanitizeUser(matchedUser);
    setCurrentUser(safeUser);
    saveSession(safeUser, remember);

    return safeUser;
  };

  const logout = () => {
    setCurrentUser(null);
    saveSession(null, false);
  };

  const value = useMemo(
    () => ({
      currentUser,
      isAuthenticated: Boolean(currentUser),
      demoCredentials: {
        email: DEMO_USER.email,
        password: DEMO_USER.password,
      },
      login,
      register,
      logout,
    }),
    [currentUser, users],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
