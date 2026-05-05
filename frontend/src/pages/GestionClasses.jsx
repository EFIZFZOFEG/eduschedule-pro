import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";

const F = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const label = { display:"block", fontSize:"0.75rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#4a5568", marginBottom:"6px" };
const input = { width:"100%", border:"1px solid #e2e8f0", borderRadius:"6px", padding:"8px 12px", fontSize:"0.875rem", outline:"none", fontFamily:F, boxSizing:"border-box" };

export default function GestionClasses() {
  const [classes, setClasses]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg]           = useState("");
  const [form, setForm]         = useState({ code:"", libelle:"", niveau:"Licence 1", effectif:0, annee_academique:"2025-2026" });

  const charger = () => { setLoading(true); api.get("/classes.php").then(r => { setClasses(r.data.data||[]); setLoading(false); }).catch(() => setLoading(false)); };
  useEffect(() => { charger(); }, []);

  const enregistrer = async () => {
    try {
      await api.post("/classes.php", form);
      setMsg("success"); setShowForm(false);
      setForm({ code:"", libelle:"", niveau:"Licence 1", effectif:0, annee_academique:"2025-2026" });
      charger();
    } catch (e) { setMsg("error:" + (e.response?.data?.message || "Erreur.")); }
  };

  if (loading) return <div style={{ display:"flex", justifyContent:"center", alignItems:"center", minHeight:"100vh" }}><div className="spinner-border text-primary" /></div>;

  return (
    <div style={{ minHeight:"100vh", background:"#f8f9fa", fontFamily:F }}>
      <Navbar />
      <div style={{ padding:"0 32px", maxWidth:"1200px", margin:"0 auto" }}>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:"28px", marginBottom:"28px" }}>
          <div>
            <h2 style={{ fontWeight:"600", fontSize:"1.5rem", color:"#2d3748", margin:"0 0 4px" }}>Classes</h2>
            <p style={{ color:"#718096", fontSize:"0.875rem", margin:0 }}>Gestion des promotions</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} style={{ background:"#2c5282", color:"#fff", border:"none", borderRadius:"6px", padding:"8px 18px", cursor:"pointer", fontSize:"0.875rem", fontFamily:F }}>
            + Nouvelle classe
          </button>
        </div>

        {msg === "success" && <div style={{ background:"#c6f6d5", border:"1px solid #9ae6b4", borderRadius:"6px", padding:"10px 14px", marginBottom:"16px", color:"#22543d", fontSize:"0.875rem" }}>Classe créée avec succès.</div>}
        {msg.startsWith("error") && <div style={{ background:"#fff5f5", border:"1px solid #feb2b2", borderRadius:"6px", padding:"10px 14px", marginBottom:"16px", color:"#c53030", fontSize:"0.875rem" }}>{msg.replace("error:","")}</div>}

        {showForm && (
          <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", padding:"24px", marginBottom:"24px", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" }}>
            <div style={{ fontSize:"0.875rem", fontWeight:"600", color:"#2d3748", marginBottom:"20px" }}>Nouvelle classe</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(200px, 1fr))", gap:"16px", marginBottom:"20px" }}>
              <div><label style={label}>Code</label><input value={form.code} onChange={e=>setForm({...form,code:e.target.value})} style={input} placeholder="RST-L1-A" /></div>
              <div><label style={label}>Libellé</label><input value={form.libelle} onChange={e=>setForm({...form,libelle:e.target.value})} style={input} placeholder="Licence 1 RST Groupe A" /></div>
              <div>
                <label style={label}>Niveau</label>
                <select value={form.niveau} onChange={e=>setForm({...form,niveau:e.target.value})} style={{ ...input }}>
                  {["Licence 1","Licence 2","Licence 3","Master 1","Master 2"].map(n=><option key={n}>{n}</option>)}
                </select>
              </div>
              <div><label style={label}>Effectif</label><input type="number" value={form.effectif} onChange={e=>setForm({...form,effectif:e.target.value})} style={input} /></div>
              <div><label style={label}>Année académique</label><input value={form.annee_academique} onChange={e=>setForm({...form,annee_academique:e.target.value})} style={input} /></div>
            </div>
            <div style={{ display:"flex", gap:"10px" }}>
              <button onClick={enregistrer} style={{ background:"#2c5282", color:"#fff", border:"none", borderRadius:"6px", padding:"8px 18px", cursor:"pointer", fontSize:"0.875rem", fontFamily:F }}>Enregistrer</button>
              <button onClick={() => setShowForm(false)} style={{ background:"#fff", color:"#4a5568", border:"1px solid #e2e8f0", borderRadius:"6px", padding:"8px 18px", cursor:"pointer", fontSize:"0.875rem", fontFamily:F }}>Annuler</button>
            </div>
          </div>
        )}

        <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", overflow:"hidden", boxShadow:"0 2px 4px rgba(0,0,0,0.02)", marginBottom:"40px" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ background:"#f7fafc" }}>
                {["Code","Libellé","Niveau","Effectif","Année académique"].map(h=>(
                  <th key={h} style={{ padding:"10px 16px", textAlign:"left", fontSize:"0.75rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#718096" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {classes.length === 0
                ? <tr><td colSpan={5} style={{ padding:"40px", textAlign:"center", color:"#718096", fontSize:"0.875rem" }}>Aucune classe enregistrée.</td></tr>
                : classes.map((c,i) => (
                  <tr key={i} style={{ borderTop:"1px solid #edf2f7" }}>
                    <td style={{ padding:"12px 16px", fontWeight:"600", color:"#2c5282", fontSize:"0.875rem" }}>{c.code}</td>
                    <td style={{ padding:"12px 16px", fontSize:"0.875rem", color:"#4a5568" }}>{c.libelle}</td>
                    <td style={{ padding:"12px 16px", fontSize:"0.875rem", color:"#4a5568" }}>{c.niveau}</td>
                    <td style={{ padding:"12px 16px", fontSize:"0.875rem", color:"#4a5568" }}>{c.effectif}</td>
                    <td style={{ padding:"12px 16px", fontSize:"0.875rem", color:"#4a5568" }}>{c.annee_academique}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
