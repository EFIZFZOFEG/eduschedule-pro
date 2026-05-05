import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function QRCodePage() {
  const [classes, setClasses] = useState([]);
  const [classeId, setClasseId] = useState("");
  const [semaine, setSemaine] = useState("");
  const [creneaux, setCreneaux] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(null);
  const [qrModal, setQrModal] = useState(null);

  useEffect(() => {
    api.get("/classes.php").then(r => setClasses(r.data.data || []));
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay() + 1));
    setSemaine(weekStart.toISOString().split('T')[0]);
  }, []);

  const chargerCreneaux = () => {
    if (!classeId || !semaine) return;
    setLoading(true);
    api.get(`/emploi_temps.php?id_classe=${classeId}&semaine=${semaine}`)
      .then(r => {
        const plannings = r.data.data || [];
        const premierPlanning = plannings[0];
        setCreneaux(premierPlanning?.creneaux || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const genererQR = async (creneauId) => {
    setGenerating(creneauId);
    try {
      const r = await api.post(`/creneaux/${creneauId}/qr`);
      chargerCreneaux();
      setQrModal({
        creneauId: creneauId,
        token: r.data.token,
        matiere: creneaux.find(c => c.id === creneauId)?.matiere || "Séance"
      });
    } catch (e) {
      alert("Erreur : " + (e.response?.data?.message || "Impossible de générer"));
    } finally {
      setGenerating(null);
    }
  };

  const copierToken = (token) => {
    navigator.clipboard.writeText(token).then(() => {
      alert("Token copié : " + token);
    });
  };

  const telechargerQR = (creneauId, matiere) => {
    const link = document.createElement('a');
    link.href = `/backend/api/creneaux/${creneauId}/qr?image=1&size=400`;
    link.download = `QR-Code-${matiere.replace(/\s+/g, '-')}-${creneauId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <Navbar />
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "32px 24px" }}>

        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ color: "#1e293b", fontSize: "1.875rem", fontWeight: "600" }}>
            Génération des QR-Codes
          </h1>
          <p style={{ color: "#64748b", marginTop: "4px" }}>
            Chaque séance a son QR-Code unique. Générez-les et envoyez-les aux enseignants.
          </p>
        </div>

        <div style={{ 
          background: "#fff", 
          padding: "20px", 
          borderRadius: "12px", 
          border: "1px solid #e2e8f0",
          marginBottom: "24px",
          display: "flex",
          gap: "16px",
          alignItems: "flex-end",
          flexWrap: "wrap"
        }}>
          <div>
            <label style={{ display: "block", marginBottom: "6px", color: "#475569", fontSize: "0.875rem", fontWeight: "500" }}>
              Classe
            </label>
            <select 
              value={classeId} 
              onChange={e => setClasseId(e.target.value)}
              style={{ padding: "10px 14px", borderRadius: "6px", border: "1px solid #e2e8f0", minWidth: "200px" }}
            >
              <option value="">Sélectionner une classe</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.libelle}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "6px", color: "#475569", fontSize: "0.875rem", fontWeight: "500" }}>
              Semaine du
            </label>
            <input 
              type="date" 
              value={semaine}
              onChange={e => setSemaine(e.target.value)}
              style={{ padding: "10px 14px", borderRadius: "6px", border: "1px solid #e2e8f0" }}
            />
          </div>

          <button 
            onClick={chargerCreneaux}
            disabled={!classeId || !semaine}
            style={{ 
              background: "#2563eb", 
              color: "#fff", 
              border: "none", 
              padding: "10px 20px", 
              borderRadius: "6px", 
              cursor: "pointer",
              fontWeight: "500",
              opacity: (!classeId || !semaine) ? 0.5 : 1
            }}
          >
            Charger les séances
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
            Chargement...
          </div>
        ) : creneaux.length > 0 ? (
          <div style={{ 
            background: "#fff", 
            borderRadius: "12px", 
            border: "1px solid #e2e8f0",
            overflow: "hidden"
          }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.75rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Jour</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.75rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Horaire</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.75rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Matière</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.75rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Enseignant</th>
                  <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "0.75rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>QR-Code</th>
                  <th style={{ padding: "12px 16px", textAlign: "right", fontSize: "0.75rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {creneaux.map((c) => (
                  <tr key={c.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "16px", fontSize: "0.875rem", color: "#1e293b", fontWeight: "500" }}>{c.jour}</td>
                    <td style={{ padding: "16px", fontSize: "0.875rem", color: "#475569" }}>
                      {c.heure_debut?.slice(0,5)} - {c.heure_fin?.slice(0,5)}
                    </td>
                    <td style={{ padding: "16px", fontSize: "0.875rem", color: "#1e293b" }}>{c.matiere}</td>
                    <td style={{ padding: "16px", fontSize: "0.875rem", color: "#475569" }}>
                      {c.prenom} {c.nom}
                    </td>
                    <td style={{ padding: "16px", textAlign: "center" }}>
                      {c.qr_token ? (
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                          <img 
                            src={`/backend/api/creneaux/${c.id}/qr?image=1&size=100`}
                            alt={`QR-${c.matiere}`}
                            style={{ width: "80px", height: "80px", borderRadius: "8px", border: "1px solid #e2e8f0" }}
                            onClick={() => setQrModal({ creneauId: c.id, token: c.qr_token, matiere: c.matiere })}
                            title="Cliquez pour agrandir"
                          />
                          <span style={{ 
                            padding: "2px 8px", 
                            background: "#dcfce7", 
                            color: "#166534", 
                            borderRadius: "9999px", 
                            fontSize: "0.7rem",
                            fontWeight: "500"
                          }}>
                            ✅ Actif
                          </span>
                        </div>
                      ) : (
                        <span style={{ 
                          padding: "4px 12px", 
                          background: "#fee2e2", 
                          color: "#991b1b", 
                          borderRadius: "9999px", 
                          fontSize: "0.75rem",
                          fontWeight: "500"
                        }}>
                          ❌ Non généré
                        </span>
                      )}
                    </td>
                    <td style={{ padding: "16px", textAlign: "right" }}>
                      {c.qr_token ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-end" }}>
                          <button 
                            onClick={() => setQrModal({ creneauId: c.id, token: c.qr_token, matiere: c.matiere })}
                            style={{ 
                              padding: "6px 12px", 
                              background: "#eff6ff", 
                              color: "#2563eb", 
                              border: "none", 
                              borderRadius: "6px", 
                              cursor: "pointer",
                              fontSize: "0.75rem",
                              fontWeight: "500"
                            }}
                          >
                            👁️ Voir QR
                          </button>
                          <button 
                            onClick={() => copierToken(c.qr_token)}
                            style={{ 
                              padding: "6px 12px", 
                              background: "#f0fdf4", 
                              color: "#16a34a", 
                              border: "none", 
                              borderRadius: "6px", 
                              cursor: "pointer",
                              fontSize: "0.75rem",
                              fontWeight: "500"
                            }}
                          >
                            📋 Token
                          </button>
                          <button 
                            onClick={() => telechargerQR(c.id, c.matiere)}
                            style={{ 
                              padding: "6px 12px", 
                              background: "#f3f4f6", 
                              color: "#374151", 
                              border: "none", 
                              borderRadius: "6px", 
                              cursor: "pointer",
                              fontSize: "0.75rem",
                              fontWeight: "500"
                            }}
                          >
                            💾 Télécharger
                          </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => genererQR(c.id)}
                          disabled={generating === c.id}
                          style={{ 
                            padding: "8px 16px", 
                            background: generating === c.id ? "#a0aec0" : "#2563eb", 
                            color: "#fff", 
                            border: "none", 
                            borderRadius: "6px", 
                            cursor: generating === c.id ? "not-allowed" : "pointer",
                            fontSize: "0.75rem",
                            fontWeight: "500"
                          }}
                        >
                          {generating === c.id ? "Génération..." : "🎯 Générer QR"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : classeId && semaine ? (
          <div style={{ 
            textAlign: "center", 
            padding: "60px", 
            color: "#94a3b8",
            background: "#fff",
            borderRadius: "12px",
            border: "1px dashed #cbd5e1"
          }}>
            <p>Aucune séance trouvée pour cette classe et cette semaine</p>
          </div>
        ) : null}

        {/* Modal QR-Code */}
        {qrModal && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000
          }} onClick={() => setQrModal(null)}>
            <div style={{
              background: "#fff",
              padding: "32px",
              borderRadius: "16px",
              maxWidth: "400px",
              width: "90%",
              textAlign: "center"
            }} onClick={e => e.stopPropagation()}>
              <h3 style={{ color: "#1e293b", marginBottom: "16px" }}>QR-Code : {qrModal.matiere}</h3>

              <img 
                src={`/backend/api/creneaux/${qrModal.creneauId}/qr?image=1&size=300`}
                alt="QR-Code"
                style={{ width: "250px", height: "250px", margin: "0 auto 16px", borderRadius: "12px", border: "2px solid #e2e8f0" }}
              />

              <div style={{ 
                background: "#f8fafc", 
                padding: "12px", 
                borderRadius: "8px", 
                marginBottom: "16px",
                fontFamily: "monospace",
                fontSize: "0.875rem",
                color: "#475569",
                wordBreak: "break-all"
              }}>
                Token: {qrModal.token}
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
                <button 
                  onClick={() => copierToken(qrModal.token)}
                  style={{ 
                    padding: "10px 20px", 
                    background: "#2563eb", 
                    color: "#fff", 
                    border: "none", 
                    borderRadius: "6px", 
                    cursor: "pointer",
                    fontWeight: "500"
                  }}
                >
                  📋 Copier Token
                </button>
                <button 
                  onClick={() => telechargerQR(qrModal.creneauId, qrModal.matiere)}
                  style={{ 
                    padding: "10px 20px", 
                    background: "#059669", 
                    color: "#fff", 
                    border: "none", 
                    borderRadius: "6px", 
                    cursor: "pointer",
                    fontWeight: "500"
                  }}
                >
                  💾 Télécharger
                </button>
              </div>

              <button 
                onClick={() => setQrModal(null)}
                style={{ 
                  marginTop: "16px",
                  padding: "8px 16px", 
                  background: "transparent", 
                  color: "#64748b", 
                  border: "1px solid #e2e8f0", 
                  borderRadius: "6px", 
                  cursor: "pointer"
                }}
              >
                Fermer
              </button>
            </div>
          </div>
        )}

        <div style={{ 
          marginTop: "32px", 
          background: "#eff6ff", 
          padding: "20px", 
          borderRadius: "12px",
          border: "1px solid #bfdbfe"
        }}>
          <h3 style={{ color: "#1e40af", fontSize: "1rem", fontWeight: "600", marginBottom: "12px" }}>
            📱 Comment ça marche ?
          </h3>
          <ol style={{ color: "#1e40af", fontSize: "0.875rem", lineHeight: "1.6", paddingLeft: "20px" }}>
            <li>Sélectionnez une classe et une semaine</li>
            <li>Cliquez sur <strong>"Générer QR"</strong> pour chaque séance</li>
            <li>Un <strong>QR-Code unique</strong> est créé pour cette séance spécifique</li>
            <li>Cliquez sur <strong>"Voir QR"</strong> pour afficher le code en grand</li>
            <li>Envoyez l'image QR à l'enseignant (WhatsApp, email, impression)</li>
            <li>L'enseignant scanne le QR ou saisit le token pour pointer</li>
            <li>Chaque QR-Code est unique et à <strong>usage unique</strong></li>
          </ol>
        </div>
      </div>
    </div>
  );
}
