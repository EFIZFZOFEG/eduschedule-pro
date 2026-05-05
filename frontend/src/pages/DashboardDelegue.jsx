import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const F = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export default function DashboardDelegue() {
  const [stats, setStats]   = useState({});
  const [loading, setLoading] = useState(true);
  const [date, setDate]     = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    setDate(new Date().toLocaleDateString("fr-FR", { weekday:"long", year:"numeric", month:"long", day:"numeric" }));
    api.get("/dashboard.php").then(r => { setStats(r.data.data || {}); setLoading(false); }).catch(() => setLoading(false));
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
          <h2 style={{ fontWeight:"600", fontSize:"1.5rem", color:"#2d3748", margin:"0 0 4px" }}>Mon espace délégué</h2>
          <p style={{ color:"#718096", fontSize:"0.875rem", margin:0 }}>Suivi pédagogique de la classe</p>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(200px, 1fr))", gap:"16px", marginBottom:"32px" }}>

          <div onClick={() => navigate("/cahiers/nouveau")} style={{ background:"#fff", borderRadius:"8px", padding:"20px", border:"1px solid #e2e8f0", cursor:"pointer", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)"}
            onMouseLeave={e => e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.02)"}
          >
            <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"12px" }}>
              <div style={{ fontSize:"0.75rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#718096" }}>Cahiers à remplir</div>
              {stats.cahiers_a_remplir > 0 && <span style={{ width:"8px", height:"8px", background:"#e53e3e", borderRadius:"50%", display:"inline-block" }} />}
            </div>
            <div style={{ fontSize:"1.75rem", fontWeight:"600", color:"#c53030", marginBottom:"4px" }}>{stats.cahiers_a_remplir ?? 0}</div>
            <div style={{ fontSize:"0.8rem", color:"#718096" }}>Séances en attente</div>
          </div>

          <div style={{ background:"#fff", borderRadius:"8px", padding:"20px", border:"1px solid #e2e8f0", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" }}>
            <div style={{ fontSize:"0.75rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#718096", marginBottom:"12px" }}>Cahiers clôturés</div>
            <div style={{ fontSize:"1.75rem", fontWeight:"600", color:"#2c5282", marginBottom:"4px" }}>{stats.cahiers_signes ?? 0}</div>
            <div style={{ fontSize:"0.8rem", color:"#718096" }}>Séances terminées</div>
          </div>

        </div>

        <div style={{ fontSize:"0.875rem", fontWeight:"600", color:"#4a5568", marginBottom:"14px" }}>Actions rapides</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(160px, 1fr))", gap:"12px", paddingBottom:"40px" }}>
          {[
            { label:"Nouveau cahier",   lien:"/cahiers/nouveau" },
            { label:"Mes cahiers",      lien:"/cahiers" },
            { label:"Emploi du temps",  lien:"/emploi-temps" },
          ].map((a, i) => (
            <div key={i} onClick={() => navigate(a.lien)} style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:"8px", padding:"16px", cursor:"pointer", textAlign:"center", fontSize:"0.875rem", color:"#4a5568", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = "#2c5282"}
              onMouseLeave={e => e.currentTarget.style.borderColor = "#e2e8f0"}
            >{a.label}</div>
          ))}
        </div>

      </div>
    </div>
  );
}
