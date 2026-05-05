import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(null);
  const [token, setToken]             = useState(null);

  useEffect(() => {
    const u = localStorage.getItem("utilisateur");
    const t = localStorage.getItem("token");
    if (u && t) { setUtilisateur(JSON.parse(u)); setToken(t); }
  }, []);

  const connexion = (u, t) => {
    setUtilisateur(u); setToken(t);
    localStorage.setItem("utilisateur", JSON.stringify(u));
    localStorage.setItem("token", t);
  };

  const deconnexion = () => {
    setUtilisateur(null); setToken(null);
    localStorage.removeItem("utilisateur");
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ utilisateur, token, connexion, deconnexion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }
