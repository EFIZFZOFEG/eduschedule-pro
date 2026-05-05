import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";

const F = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const lbl = { display:"block", fontSize:"0.75rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#4a5568", marginBottom:"6px" };
const inp = { width:"100%", border:"1px solid #e2e8f0", borderRadius:"6px", padding:"8px 12px", fontSize:"0.875rem", outline:"none", fontFamily:F, boxSizing:"border-box" };

export default function GestionEnseignants() {
  const [enseignants, setEnseignants] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showForm, setShowForm]       = useState(false);
  const [msg, setMsg]                 = useState("");
  const [form, setForm]               = useState({ matricule:"", nom:"", prenom:"", email:"", telephone:"", specialite:"", statut:"vacataire", taux_horaire:5000 });

  const charger = () => { setLoading(true); api.get("/enseignants.php").then(r => { setEnseignants(r.data.data||[]); setLoading(false); }).catch(() => setLoading(false)); };
  useEffect(() => { charger(); }, []);

  const enregistrer = async () => {
    try {
      await api.post("/enseignants.php", form);
      setMsg("success"); setShowForm(false);
      setForm({ matricule:"", nom:"", prenom:"", email:"", telephone:"", specialite:"", statut:"vacataire", taux_horaire:5000 });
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
            <h2 style={{ fontWeight:"600", fontSize:"1.5rem", color:"#2d3748", margin:"0 0 4px" }}>Enseignants</h2>
            <p style={{ color:"#718096", fontSize:"0.875rem", margin:0 }}>Gestion du corps enseignant</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} style={{ background:"#2c5282", color:"#fff", border:"none", borderRadius:"6px", padding:"8px 18px", cursor:"pointer", fontSize:"0.875rem", fontFamily:F }}>
            + Nouvel enseignant
          </button>
        </div>

        {msg === "success" && <div style={{ background:"#c6f6d5", border:"1px solid #9ae6b4", borderRadius:"6px", padding:"10px 14px", marginBottom:"16px", color:"#22543d", fontSize:"0.875rem" }}>Enseignant ajouté. Mot de passe par défaut : isge2026</div>}
        {msg.startsWith("error") && <div style={{ background:"#fff5f5", border:"1px solid #feb2b2", borderRadius:"6px", padding:"10px 14px", marginBottom:"16px", color:"#c53030", fontSize:"0.875rem" }}>{msg.replace("error:","")}</div>}

        {showForm && (
          <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", padding:"24px", marginBottom:"24px", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" }}>
            <div style={{ fontSize:"0.875rem", fontWeight:"600", color:"#2d3748", marginBottom:"20px" }}>Nouvel enseignant</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(200px, 1fr))", gap:"16px", marginBottom:"20px" }}>
              {[["Matricule","matricule","text","ISGE-ENS-008"],["Nom","nom","text",""],["Prénom","prenom","text",""],["Email","email","email",""],["Téléphone","telephone","text",""],["Spécialité","specialite","text",""]].map(([l,k,t,ph])=>(
                <div key={k}><label style={lbl}>{l}</label><input type={t} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} style={inp} placeholder={ph} /></div>
              ))}
              <div>
                <label style={lbl}>Statut</label>
                <select value={form.statut} onChange={e=>setForm({...form,statut:e.target.value})} style={{ ...inp }}>
                  <option value="vacataire">Vacataire</option>
                  <option value="permanent">Permanent</option>
                </select>
              </div>
              <div><label style={lbl}>Taux horaire (FCFA)</label><input type="number" value={form.taux_horaire} onChange={e=>setForm({...form,taux_horaire:e.target.value})} style={inp} /></div>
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
                {["Matricule","Nom & Prénom","Email","Spécialité","Statut","Taux/h"].map(h=>(
                  <th key={h} style={{ padding:"10px 16px", textAlign:"left", fontSize:"0.75rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#718096" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {enseignants.length === 0
                ? <tr><td colSpan={6} style={{ padding:"40px", textAlign:"center", color:"#718096", fontSize:"0.875rem" }}>Aucun enseignant enregistré.</td></tr>
                : enseignants.map((e,i) => (
                  <tr key={i} style={{ borderTop:"1px solid #edf2f7" }}>
                    <td style={{ padding:"12px 16px", fontWeight:"600", color:"#2c5282", fontSize:"0.875rem" }}>{e.matricule}</td>
                    <td style={{ padding:"12px 16px", fontWeight:"500", fontSize:"0.875rem" }}>{e.nom} {e.prenom}</td>
                    <td style={{ padding:"12px 16px", fontSize:"0.875rem", color:"#718096" }}>{e.email}</td>
                    <td style={{ padding:"12px 16px", fontSize:"0.875rem", color:"#4a5568" }}>{e.specialite}</td>
                    <td style={{ padding:"12px 16px" }}>
                      <span style={{ display:"inline-block", padding:"2px 8px", borderRadius:"4px", fontSize:"0.72rem", fontWeight:"600", background: e.statut==="permanent"?"#bee3f8":"#fefcbf", color: e.statut==="permanent"?"#2a4365":"#744210" }}>{e.statut}</span>
                    </td>
                    <td style={{ padding:"12px 16px", fontSize:"0.875rem", fontWeight:"600", color:"#2c5282" }}>{e.taux_horaire} FCFA</td>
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
