import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function DashboardAdmin() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [dateActuelle, setDateActuelle] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    setDateActuelle(new Date().toLocaleDateString('fr-FR', options));

    api.get("/dashboard.php")
      .then(r => { 
        setStats(r.data.data || {}); 
        setLoading(false); 
      })
      .catch(() => setLoading(false));
  }, []);

  const cartesStats = [
    { 
      id: "classes",
      titre: "Classes", 
      valeur: stats.total_classes, 
      icone: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3l9 4v10l-9 4-9-4V7l9-4z"/>
          <path d="M12 12l9-4"/><path d="M12 12v10"/><path d="M12 12L3 8"/>
        </svg>
      ),
      couleur: "#2563eb",
      lien: "/classes",
      sousTexte: "Gérer les classes"
    },
    { 
      id: "enseignants",
      titre: "Enseignants", 
      valeur: stats.total_enseignants, 
      icone: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      ),
      couleur: "#059669",
      lien: "/enseignants",
      sousTexte: "Vacataires & permanents"
    },
    { 
      id: "qr-codes",
      titre: "QR-Codes", 
      valeur: stats.qr_codes_actifs, 
      icone: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
          <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
        </svg>
      ),
      couleur: "#0891b2",
      lien: "/qr-codes",
      sousTexte: "Gérer les tokens de pointage"
    },
    { 
      id: "seances",
      titre: "Séances du jour", 
      valeur: stats.seances_aujourdhui, 
      icone: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
          <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
          <line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
      ),
      couleur: "#7c3aed",
      lien: "/emploi-temps",
      sousTexte: "Voir le planning"
    },
    { 
      id: "cahiers",
      titre: "Cahiers en attente", 
      valeur: stats.cahiers_non_signes, 
      icone: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
        </svg>
      ),
      couleur: stats.cahiers_non_signes > 0 ? "#dc2626" : "#6b7280",
      lien: "/cahiers",
      sousTexte: stats.cahiers_non_signes > 0 ? "Action requise" : "Tous à jour",
      alerte: stats.cahiers_non_signes > 0
    },
    { 
      id: "vacations",
      titre: "Vacations", 
      valeur: stats.vacations_en_attente, 
      icone: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="1" x2="12" y2="23"/>
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
        </svg>
      ),
      couleur: "#ea580c",
      lien: "/vacations",
      sousTexte: "En attente de validation"
    },
    { 
      id: "retards",
      titre: "Retards", 
      valeur: stats.pointages_retard, 
      icone: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
      ),
      couleur: stats.pointages_retard > 0 ? "#dc2626" : "#6b7280",
      lien: "/pointages",
      sousTexte: stats.pointages_retard > 0 ? "Alerte présence" : "Aucun retard",
      alerte: stats.pointages_retard > 0
    },
  ];

  const actionsRapides = [
    { label: "Nouvel emploi du temps", lien: "/emploi-temps/nouveau", icone: "+", description: "Créer un planning pour une classe" },
    { label: "Ajouter un enseignant",  lien: "/enseignants/nouveau",  icone: "+", description: "Enregistrer un nouveau profil" },
    { label: "Nouvelle classe",        lien: "/classes/nouveau",      icone: "+", description: "Créer une classe pour l'année" },
    { label: "Générer QR-Codes",       lien: "/qr-codes",             icone: "📱", description: "Créer des tokens de pointage" },
    { label: "Générer les vacations",  lien: "/vacations/generer",    icone: "→", description: "Calculer les fiches du mois" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <Navbar />
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "32px 24px" }}>
        <div style={{ marginBottom: "32px" }}>
          <p style={{ color: "#64748b", fontSize: "0.875rem", textTransform: "capitalize", marginBottom: "4px" }}>
            {dateActuelle}
          </p>
          <h1 style={{ color: "#1e293b", fontSize: "1.875rem", fontWeight: "600", letterSpacing: "-0.025em" }}>
            Tableau de bord
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: "4px" }}>
            Vue d'ensemble de l'activité pédagogique
          </p>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "200px" }}>
            <div style={{ width: "40px", height: "40px", border: "3px solid #e2e8f0", borderTop: "3px solid #2563eb", borderRadius: "50%", animation: "spin 1s linear infinite" }}/>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px", marginBottom: "40px" }}>
              {cartesStats.map((carte) => (
                <div 
                  key={carte.id}
                  onClick={() => navigate(carte.lien)}
                  style={{ 
                    background: "#fff", borderRadius: "12px", padding: "24px", 
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)", cursor: "pointer",
                    border: carte.alerte ? `2px solid ${carte.couleur}` : "1px solid #e2e8f0",
                    transition: "all 0.2s ease", position: "relative", overflow: "hidden"
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)"; e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  {carte.alerte && (
                    <div style={{ position: "absolute", top: "12px", right: "12px", width: "8px", height: "8px", background: carte.couleur, borderRadius: "50%", animation: "pulse 2s infinite" }}/>
                  )}
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "16px" }}>
                    <div style={{ padding: "10px", background: `${carte.couleur}15`, borderRadius: "8px", color: carte.couleur }}>
                      {carte.icone}
                    </div>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                  </div>
                  <div style={{ fontSize: "2rem", fontWeight: "700", color: "#1e293b", lineHeight: "1" }}>
                    {carte.valeur ?? 0}
                  </div>
                  <div style={{ color: "#475569", fontSize: "0.875rem", fontWeight: "500", marginTop: "8px" }}>
                    {carte.titre}
                  </div>
                  <div style={{ color: carte.alerte ? carte.couleur : "#94a3b8", fontSize: "0.75rem", marginTop: "4px", fontWeight: carte.alerte ? "500" : "normal" }}>
                    {carte.sousTexte}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: "32px" }}>
              <h2 style={{ color: "#1e293b", fontSize: "1.125rem", fontWeight: "600", marginBottom: "16px" }}>
                Actions rapides
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px" }}>
                {actionsRapides.map((action, index) => (
                  <button 
                    key={index}
                    onClick={() => navigate(action.lien)}
                    style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "12px", textAlign: "left", transition: "all 0.2s ease" }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#2563eb"; e.currentTarget.style.background = "#f8fafc"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.background = "#fff"; }}
                  >
                    <span style={{ width: "32px", height: "32px", background: "#eff6ff", color: "#2563eb", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem", fontWeight: "500" }}>
                      {action.icone}
                    </span>
                    <div>
                      <div style={{ color: "#1e293b", fontSize: "0.875rem", fontWeight: "500" }}>{action.label}</div>
                      <div style={{ color: "#64748b", fontSize: "0.75rem", marginTop: "2px" }}>{action.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ background: "#fff", borderRadius: "12px", padding: "24px", border: "1px solid #e2e8f0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h2 style={{ color: "#1e293b", fontSize: "1.125rem", fontWeight: "600" }}>Activité récente</h2>
                <button style={{ color: "#2563eb", fontSize: "0.875rem", background: "none", border: "none", cursor: "pointer", fontWeight: "500" }}>Voir tout →</button>
              </div>
              <div style={{ padding: "32px", textAlign: "center", color: "#94a3b8", background: "#f8fafc", borderRadius: "8px", border: "1px dashed #cbd5e1" }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: "0 auto 12px", opacity: 0.5 }}>
                  <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <p style={{ fontSize: "0.875rem", margin: 0 }}>L'historique des activités sera disponible prochainement</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
