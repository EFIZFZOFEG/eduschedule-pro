import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const roles = {
  administrateur: "Administrateur",
  enseignant: "Enseignant",
  delegue: "Délégué",
  surveillant: "Surveillant Général",
  comptable: "Responsable Comptable",
  etudiant: "Étudiant",
};

export default function Navbar() {
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  return (
    <nav style={{
      background: "#2c5282",
      padding: "0 32px",
      height: "56px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        <span
          onClick={() => navigate("/")}
          style={{ color: "#fff", fontWeight: "600", fontSize: "1rem", cursor: "pointer", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
        >
          EduSchedule Pro
        </span>
        <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.75rem" }}>ISGE-BF</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        {utilisateur && (
          <span style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.82rem", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
            {utilisateur.nom} &nbsp;·&nbsp;
            <span style={{ color: "rgba(255,255,255,0.6)" }}>{roles[utilisateur.role]}</span>
          </span>
        )}
        <button
          onClick={deconnexion}
          style={{
            background: "rgba(255,255,255,0.12)",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: "6px",
            padding: "6px 14px",
            cursor: "pointer",
            fontSize: "0.8rem",
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          Déconnexion
        </button>
      </div>
    </nav>
  );
}
