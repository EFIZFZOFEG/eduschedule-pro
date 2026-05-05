import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const F = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export default function DashboardEnseignant() {
  const [stats, setStats]   = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(false);
  const [date, setDate]     = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    setDate(new Date().toLocaleDateString("fr-FR", { weekday:"long", year:"numeric", month:"long", day:"numeric" }));
    api.get("/dashboard.php")
      .then(r => { setStats(r.data.data || {}); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, []);

  if (loading) return (
    <div style={{ display:"flex", justifyContent:"center", alignItems:"center", minHeight:"100vh" }}>
      <div className="spinner-border text-primary" />
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:"#f8f9fa", fontFamily:F, color:"#333" }}>
      <Navbar />
      <div style={{ padding:"0 32px", maxWidth:"1200px", margin:"0 auto" }}>

        <div style={{ marginTop:"28px", marginBottom:"28px" }}>
          <p style={{ color:"#718096", fontSize:"0.875rem", marginBottom:"6px" }}>{date}</p>
          <h2 style={{ fontWeight:"600", fontSize:"1.5rem", color:"#2d3748", margin:"0 0 4px" }}>Mon espace</h2>
          <p style={{ color:"#718096", fontSize:"0.875rem", margin:0 }}>Tableau de bord enseignant</p>
        </div>

        {error && <div className="alert alert-warning" style={{ fontSize:"0.85rem", borderRadius:"6px", marginBottom:"20px" }}>Impossible de charger les statistiques.</div>}

        {/* Cartes */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(200px, 1fr))", gap:"16px", marginBottom:"32px" }}>
          <div onClick={() => navigate("/emploi-temps")} style={card}>
            <div style={{ fontSize:"0.75rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#718096", marginBottom:"12px" }}>Mes séances</div>
            <div style={{ fontSize:"1.75rem", fontWeight:"600", color:"#2c5282", marginBottom:"4px" }}>{stats.mes_seances_semaine ?? 0}</div>
            <div style={{ fontSize:"0.8rem", color:"#718096" }}>Cette semaine</div>
          </div>
        </div>

        {/* Mes vacations */}
        <div style={{ fontSize:"0.875rem", fontWeight:"600", color:"#4a5568", marginBottom:"14px", marginTop:"8px" }}>Mes dernières vacations</div>
        {stats.mes_vacations?.length > 0 ? (
          <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", overflow:"hidden", boxShadow:"0 2px 4px rgba(0,0,0,0.02)", marginBottom:"32px" }}>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr style={{ background:"#f7fafc" }}>
                  {["Mois","Année","Montant brut","Montant net","Statut"].map(h => (
                    <th key={h} style={th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.mes_vacations.map((v, i) => (
                  <tr key={i} style={{ borderBottom:"1px solid #edf2f7" }}>
                    <td style={td}>{v.mois}</td>
                    <td style={td}>{v.annee}</td>
                    <td style={td}>{v.montant_brut} FCFA</td>
                    <td style={{ ...td, fontWeight:"600", color:"#2c5282" }}>{v.montant_net} FCFA</td>
                    <td style={td}><span style={badge(v.statut)}>{v.statut}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", padding:"40px", textAlign:"center", color:"#718096", fontSize:"0.875rem", marginBottom:"32px" }}>
            Aucune vacation disponible.
          </div>
        )}

        {/* Actions */}
        <div style={{ fontSize:"0.875rem", fontWeight:"600", color:"#4a5568", marginBottom:"14px" }}>Actions rapides</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(160px, 1fr))", gap:"12px", paddingBottom:"40px" }}>
          <ActionBtn label="Pointage QR" onClick={() => navigate("/pointages")} />
          <ActionBtn label="Emploi du temps" onClick={() => navigate("/emploi-temps")} />
          <ActionBtn label="Mes vacations" onClick={() => navigate("/vacations")} />
        </div>

      </div>
    </div>
  );
}

function ActionBtn({ label, onClick }) {
  return (
    <div onClick={onClick} style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:"8px", padding:"16px", cursor:"pointer", textAlign:"center", fontSize:"0.875rem", color:"#4a5568", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" }}
      onMouseEnter={e => e.currentTarget.style.borderColor = "#2c5282"}
      onMouseLeave={e => e.currentTarget.style.borderColor = "#e2e8f0"}
    >{label}</div>
  );
}

const card = { background:"#fff", borderRadius:"8px", padding:"20px", border:"1px solid #e2e8f0", cursor:"pointer", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" };
const th = { padding:"10px 16px", textAlign:"left", fontSize:"0.75rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#718096", whiteSpace:"nowrap" };
const td = { padding:"12px 16px", fontSize:"0.875rem", color:"#4a5568" };
const badge = (s) => ({
  display:"inline-block", padding:"2px 8px", borderRadius:"4px", fontSize:"0.72rem", fontWeight:"600",
  background: s === "payee" ? "#c6f6d5" : s === "approuvee_comptable" ? "#bee3f8" : "#fefcbf",
  color: s === "payee" ? "#22543d" : s === "approuvee_comptable" ? "#2a4365" : "#744210",
});
