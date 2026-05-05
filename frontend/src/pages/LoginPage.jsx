import React, { useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import logo from "../images/isge-logo.png";
import batiment from "../images/isge-batiment.jpeg";

/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : src/pages/LoginPage.jsx
 * Rôle    : Page de connexion stylée aux couleurs de l'ISGE
 * Auteur  : Adyl
 */

function LoginPage() {
  const [email, setEmail]           = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur]         = useState("");

  const handleConnexion = async () => {
    setErreur("");
    if (!email || !motDePasse) {
      setErreur("Veuillez remplir tous les champs.");
      return;
    }
    setChargement(true);
    try {
      const reponse = await axios.post(
        "http://localhost/eduschedule_pro/backend/api/auth.php?action=login",
        { email, password: motDePasse }
      );
      if (reponse.data.succes) {
        localStorage.setItem("token", reponse.data.token);
        localStorage.setItem("utilisateur", JSON.stringify(reponse.data.utilisateur));
        const role = reponse.data.utilisateur.role;
        if (role === "administrateur")   window.location.href = "/dashboard/admin";
        else if (role === "enseignant")  window.location.href = "/dashboard/enseignant";
        else if (role === "delegue")     window.location.href = "/dashboard/delegue";
        else if (role === "surveillant") window.location.href = "/dashboard/surveillant";
        else if (role === "comptable")   window.location.href = "/dashboard/comptable";
        else                             window.location.href = "/dashboard";
      }
    } catch (err) {
      if (err.response?.data?.message) {
        setErreur(err.response.data.message);
      } else {
        setErreur("Erreur de connexion. Vérifiez que le serveur est lancé.");
      }
    } finally {
      setChargement(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundImage: `url(${batiment})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {/* Couche verte sombre sur le fond */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0, 60, 10, 0.65)",
          backdropFilter: "blur(2px)",
        }}
      />

      <div className="container" style={{ position: "relative", zIndex: 10 }}>
        <div className="row justify-content-center">
          <div className="col-md-5 col-sm-10">
            <div
              style={{
                background: "rgba(255,255,255,0.96)",
                borderRadius: "20px",
                overflow: "hidden",
                boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
              }}
            >

              {/* EN-TÊTE */}
              <div
                style={{
                  background: "linear-gradient(135deg, #1a6b1a 0%, #0d8a0d 60%, #00aa00 100%)",
                  padding: "28px 20px 20px",
                  textAlign: "center",
                  borderBottom: "4px solid #00cc00",
                }}
              >
                <img
                  src={logo}
                  alt="Logo ISGE-BF"
                  style={{
                    width: "90px",
                    height: "90px",
                    objectFit: "contain",
                    marginBottom: "12px",
                    filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.3))",
                  }}
                />
                <h3
                  style={{
                    color: "#ffffff",
                    fontWeight: "800",
                    fontSize: "1.5rem",
                    letterSpacing: "2px",
                    textTransform: "uppercase",
                    marginBottom: "4px",
                    textShadow: "0 2px 6px rgba(0,0,0,0.4)",
                    fontFamily: "'Segoe UI', sans-serif",
                  }}
                >
                  📅 EduSchedule Pro
                </h3>
                <p style={{ color: "#ccffcc", fontSize: "0.82rem", letterSpacing: "1px", marginBottom: "2px", fontStyle: "italic" }}>
                  Institut Supérieur de Génie Électrique
                </p>
                <p style={{ color: "#aaffaa", fontSize: "0.75rem", marginBottom: "0" }}>
                  Réseaux & Systèmes de Télécommunications — 2025/2026
                </p>
              </div>

              {/* FORMULAIRE */}
              <div style={{ padding: "28px 35px" }}>
                <h5
                  style={{
                    textAlign: "center",
                    color: "#1a6b1a",
                    fontWeight: "700",
                    marginBottom: "22px",
                    fontSize: "1rem",
                    letterSpacing: "0.5px",
                  }}
                >
                  Connectez-vous à votre espace
                </h5>

                {erreur && (
                  <div
                    style={{
                      background: "#fff0f0",
                      border: "1px solid #ffaaaa",
                      borderRadius: "10px",
                      padding: "10px 14px",
                      marginBottom: "16px",
                      color: "#cc0000",
                      fontSize: "0.88rem",
                    }}
                  >
                    ⚠️ {erreur}
                  </div>
                )}

                {/* Email */}
                <div style={{ marginBottom: "16px" }}>
                  <label style={{ fontWeight: "600", color: "#1a6b1a", fontSize: "0.88rem", marginBottom: "6px", display: "block" }}>
                    📧 Adresse email
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="exemple@isge.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      borderRadius: "10px",
                      border: "2px solid #aaddaa",
                      padding: "11px 15px",
                      fontSize: "0.93rem",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#00aa00")}
                    onBlur={(e)  => (e.target.style.borderColor = "#aaddaa")}
                  />
                </div>

                {/* Mot de passe */}
                <div style={{ marginBottom: "24px" }}>
                  <label style={{ fontWeight: "600", color: "#1a6b1a", fontSize: "0.88rem", marginBottom: "6px", display: "block" }}>
                    🔒 Mot de passe
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="••••••••"
                    value={motDePasse}
                    onChange={(e) => setMotDePasse(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleConnexion()}
                    style={{
                      borderRadius: "10px",
                      border: "2px solid #aaddaa",
                      padding: "11px 15px",
                      fontSize: "0.93rem",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#00aa00")}
                    onBlur={(e)  => (e.target.style.borderColor = "#aaddaa")}
                  />
                </div>

                {/* Bouton */}
                <button
                  onClick={handleConnexion}
                  disabled={chargement}
                  style={{
                    width: "100%",
                    padding: "13px",
                    background: chargement
                      ? "#aaaaaa"
                      : "linear-gradient(135deg, #1a6b1a, #00aa00)",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "12px",
                    fontWeight: "700",
                    fontSize: "1rem",
                    letterSpacing: "1px",
                    cursor: chargement ? "not-allowed" : "pointer",
                    boxShadow: "0 4px 15px rgba(0,170,0,0.4)",
                  }}
                >
                  {chargement ? (
                    <><span className="spinner-border spinner-border-sm me-2" />Connexion...</>
                  ) : (
                    "🔓 Se connecter"
                  )}
                </button>
              </div>

              {/* PIED */}
              <div
                style={{
                  background: "#f0fff0",
                  borderTop: "2px solid #cceecc",
                  padding: "12px",
                  textAlign: "center",
                }}
              >
                <small style={{ color: "#1a6b1a", fontWeight: "600", fontSize: "0.8rem" }}>
                  ISGE-BF © 2025 — Tous droits réservés
                </small>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
