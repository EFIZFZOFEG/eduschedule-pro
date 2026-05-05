import React, { useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function PointagePage() {
  const [token, setToken] = useState("");
  const [resultat, setResultat] = useState(null);
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(false);

  const scanner = async () => {
    setErreur("");
    setResultat(null);

    if (!token.trim()) {
      setErreur("Veuillez saisir le code token fourni par l'administrateur");
      return;
    }

    setLoading(true);
    try {
      const r = await api.post("/pointages.php", { token_qr: token.trim() });
      setResultat(r.data);
      setToken("");
    } catch (e) {
      const msg = e.response?.data?.message || "Erreur lors du pointage.";
      setErreur(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fa" }}>
      <Navbar />
      <div style={{ padding: "32px", maxWidth: "520px", margin: "0 auto" }}>

        <div style={{ marginTop: "28px", marginBottom: "28px" }}>
          <h2 style={{ fontWeight: "600", fontSize: "1.5rem", color: "#2d3748", marginBottom: "8px" }}>
            Pointage Enseignant
          </h2>
          <p style={{ color: "#718096", fontSize: "0.875rem", margin: 0 }}>
            Saisissez le code token reçu de l'administration
          </p>
        </div>

        <div style={{ background: "#ebf8ff", borderRadius: "6px", padding: "12px 14px", marginBottom: "20px" }}>
          <div style={{ fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", color: "#2c5282", marginBottom: "4px" }}>
            Instructions
          </div>
          <div style={{ fontSize: "0.8rem", color: "#2c5282", lineHeight: "1.6" }}>
            1. Vous avez reçu un code token de l'administrateur (SMS/WhatsApp/Email)<br/>
            2. Saisissez ce code ci-dessous<br/>
            3. Validez — votre heure de début est enregistrée automatiquement<br/>
            4. Le token est valide ±15 minutes autour de l'heure prévue
          </div>
        </div>

        <div style={{ background: "#fff", borderRadius: "8px", border: "1px solid #e2e8f0", padding: "20px", marginBottom: "20px" }}>
          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", color: "#4a5568", marginBottom: "6px" }}>
              Code Token de la séance
            </label>
            <input
              type="text"
              value={token}
              onChange={e => setToken(e.target.value)}
              onKeyDown={e => e.key === "Enter" && scanner()}
              placeholder="Ex: Xk9#mP2$vL7nQ4"
              autoFocus
              style={{ 
                width: "100%", 
                border: "1px solid #e2e8f0", 
                borderRadius: "6px", 
                padding: "10px 12px",
                fontSize: "1rem",
                fontFamily: "monospace",
                letterSpacing: "0.1em"
              }}
            />
          </div>

          {erreur && (
            <div style={{ background: "#fff5f5", border: "1px solid #feb2b2", borderRadius: "6px", padding: "12px", marginBottom: "16px", color: "#c53030", fontSize: "0.875rem" }}>
              {erreur}
            </div>
          )}

          {resultat && (
            <div style={{
              background: resultat.statut === "retard" ? "#fffaf0" : "#f0fff4",
              border: `1px solid ${resultat.statut === "retard" ? "#fbd38d" : "#9ae6b4"}`,
              borderRadius: "6px", 
              padding: "14px 16px", 
              marginBottom: "16px"
            }}>
              <div style={{ fontWeight: "600", color: resultat.statut === "retard" ? "#c05621" : "#22543d", marginBottom: "8px" }}>
                {resultat.statut === "retard" ? "⚠️ Pointage avec retard" : "✅ Pointage validé"}
              </div>
              <div style={{ fontSize: "0.82rem", color: "#4a5568" }}>
                <div><strong>Matière :</strong> {resultat.matiere}</div>
                <div><strong>Classe :</strong> {resultat.classe}</div>
                <div><strong>Heure prévue :</strong> {resultat.heure_prevue}</div>
                <div><strong>Heure réelle :</strong> {resultat.heure_reelle}</div>
              </div>
              {resultat.statut === "retard" && (
                <div style={{ marginTop: "8px", fontSize: "0.78rem", color: "#c05621" }}>
                  Une alerte a été envoyée au surveillant général.
                </div>
              )}
            </div>
          )}

          <button 
            onClick={scanner} 
            disabled={loading}
            style={{
              width: "100%", 
              background: loading ? "#a0aec0" : "#2c5282",
              color: "#fff", 
              border: "none", 
              borderRadius: "6px",
              padding: "12px", 
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: "0.875rem",
              fontWeight: "500"
            }}
          >
            {loading ? "Validation en cours..." : "Valider le pointage"}
          </button>
        </div>

        <div style={{ background: "#fff", borderRadius: "8px", border: "1px solid #e2e8f0", padding: "16px" }}>
          <div style={{ fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", color: "#4a5568", marginBottom: "12px" }}>
            Tokens de test (démonstration)
          </div>
          {[
            ["Xk9#mP2$vL7nQ4", "Réseaux — RST L1 — Lundi 8h"],
            ["Ab3$wE8#zK1mN9", "Dev Web — RST L1 — Mardi 10h"],
            ["Pq7&rT4!yU2oP5", "Signal — RST L1 — Mercredi 14h"],
          ].map(([t, label], i) => (
            <div 
              key={i} 
              onClick={() => setToken(t)}
              style={{ 
                padding: "8px 10px", 
                background: "#f7fafc", 
                borderRadius: "4px", 
                marginBottom: "6px",
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <code style={{ fontSize: "0.75rem", color: "#2c5282", fontFamily: "monospace" }}>{t}</code>
              <span style={{ fontSize: "0.72rem", color: "#718096" }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
