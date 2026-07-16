import { createContext, useContext, useEffect, useState } from "react";

export type AuthUser = {
  userId: number;
  username: string;
  name?: string;
  role: "admin" | "receptionist" | "lab_technician" | "doctor";
};

type AuthContextValue = {
  token: string | null;
  setToken: React.Dispatch<React.SetStateAction<string | null>>;
  user: AuthUser | null;
  setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("lab360_token")
  );
  const [user, setUser] = useState<AuthUser | null>(() => {
    const userData = localStorage.getItem("lab360_user");
    return userData ? (JSON.parse(userData) as AuthUser) : null;
  });

  useEffect(() => {
    if (token) localStorage.setItem("lab360_token", token);
    else localStorage.removeItem("lab360_token");
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem("lab360_user", JSON.stringify(user));
    else localStorage.removeItem("lab360_user");
  }, [user]);

  return (
    <AuthContext.Provider value={{ token, setToken, user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
