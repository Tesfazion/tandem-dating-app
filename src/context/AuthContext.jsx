import { createContext, useContext } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage("tandem_user", null);
  const login = (email) =>
    setUser({ email, name: email.split("@")[0], onboarded: false });
  const logout = () => setUser(null);
  const setOnboarded = () => setUser((u) => ({ ...u, onboarded: true }));
  // Partial profile updates from Edit Profile / onboarding.
  const updateUser = (patch) => setUser((u) => ({ ...u, ...(patch || {}) }));
  return (
    <AuthContext.Provider
      value={{ user, login, logout, setOnboarded, updateUser, isAuth: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);

