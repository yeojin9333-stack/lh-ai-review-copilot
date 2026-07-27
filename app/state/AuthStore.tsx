"use client";

import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

export type UserRole = "reviewer" | "lhManager";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  organization: string;
  role: UserRole;
}

type AuthStore = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isReady: boolean;
  login: (identifier: string, password: string, remember: boolean) => boolean;
  loginAsDemo: (role: UserRole) => void;
  logout: () => void;
};

const STORAGE_KEY = "lh-review-copilot-auth";
export const demoUsers: Record<UserRole, AuthUser> = {
  reviewer: { id: "reviewer-01", name: "김검토", email: "reviewer@demo.lh.kr", organization: "외부 설계검토위원", role: "reviewer" },
  lhManager: { id: "manager-01", name: "이담당", email: "manager@lh.or.kr", organization: "LH 설계관리팀", role: "lhManager" },
};

const AuthContext = createContext<AuthStore | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) || window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) setUser(JSON.parse(saved) as AuthUser);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      window.sessionStorage.removeItem(STORAGE_KEY);
    } finally {
      setReady(true);
    }
  }, []);

  const persist = (next: AuthUser, remember = true) => {
    setUser(next);
    const storage = remember ? window.localStorage : window.sessionStorage;
    const other = remember ? window.sessionStorage : window.localStorage;
    other.removeItem(STORAGE_KEY);
    storage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const value = useMemo<AuthStore>(() => ({
    user,
    isAuthenticated: Boolean(user),
    isReady,
    login(identifier, password, remember) {
      const normalized = identifier.trim().toLowerCase();
      const matched = Object.values(demoUsers).find(account =>
        account.email.toLowerCase() === normalized || account.id === normalized
      );
      if (!matched || password !== "demo1234") return false;
      persist(matched, remember);
      return true;
    },
    loginAsDemo(role) {
      persist(demoUsers[role], true);
    },
    logout() {
      setUser(null);
      window.localStorage.removeItem(STORAGE_KEY);
      window.sessionStorage.removeItem(STORAGE_KEY);
    },
  }), [user, isReady]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("AuthProvider가 필요합니다.");
  return context;
}

export const defaultDashboard = (role: UserRole) => role === "reviewer" ? "/reviewer/dashboard" : "/manager/dashboard";

