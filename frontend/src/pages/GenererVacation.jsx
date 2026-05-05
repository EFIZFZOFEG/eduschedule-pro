import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const F = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const lbl = { display:"block", fontSize:"0.75rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#4a5568", marginBottom:"6px" };
const inp = { width:"100%", border:"1px solid #e2e8f0", borderRadius:"6px", padding:"8px 12px", fontSize:"0.875rem", outline:"none", fontFamily:F, boxSizing:"border-box" };
const MOIS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

export default function GenererVacation() {
  const [enseignants, setEnseignants] = useState([]);
  const [form, setForm]   = useState({ id_enseignant:"", mois:new Date().getMonth()+1, annee:new Date().getFullYear() });
  const [resultat, setResultat] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [msg, setMsg]           = useState("");
  const navigate = useNavigate();

  useEffect(() => { api.get("/enseignants.php").then(r => setEnseignants(r.data.data||[])); }, []);

  const generer = async () => {
    if (!form.id_enseignant) { setMsg("error:Veuillez sélectionner un enseignant."); return; }
    setLoading(true); setMsg(""); setResultat(null);
    try {
      const r = await api.post("/vacations.php?action=generer", form);
      setResultat(r.data); setMsg("success");
    } catch (e) { setMsg("error:" + (e.response?.data?.message || "Erreur.")); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:"100vh", background:"#f8f9fa", fontFamily:F }}>
      <Navbar />
      <div style={{ padding:"0 32px", maxWidth:"600px", margin:"0 auto" }}>

        <div style={{ marginTop:"28px", marginBottom:"28px" }}>
          <h2 style={{ fontWeight:"600", fontSize:"1.5rem", color:"#2d3748", margin:"0 0 4px" }}>Générer une vacation</h2>
          <p style={{ color:"#718096", fontSize:"0.875rem", margin:0 }}>Calcul automatique des heures et montants</p>
        </div>

        {msg === "success" && <div style={{ background:"#c6f6d5", border:"1px solid #9ae6b4", borderRadius:"6px", padding:"10px 14px", marginBottom:"16px", color:"#22543d", fontSize:"0.875rem" }}>Fiche générée avec succès.</div>}
        {msg.startsWith("error") && <div style={{ background:"#fff5f5", border:"1px solid #feb2b2", borderRadius:"6px", padding:"10px 14px", marginBottom:"16px", color:"#c53030", fontSize:"0.875rem" }}>{msg.replace("error:","")}</div>}

        <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", padding:"24px", boxShadow:"0 2px 4px rgba(0,0,0,0.02)", marginBottom:"20px" }}>
          <div style={{ marginBottom:"16px" }}>
            <label style={lbl}>Enseignant</label>
            <select value={form.id_enseignant} onChange={e=>setForm({...form,id_enseignant:e.target.value})} style={{ ...inp }}>
              <option value="">— Choisir l'enseignant —</option>
              {enseignants.map(e=><option key={e.id} value={e.id}>{e.nom} {e.prenom} ({e.statut})</option>)}
            </select>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px", marginBottom:"20px" }}>
            <div>
              <label style={lbl}>Mois</label>
              <select value={form.mois} onChange={e=>setForm({...form,mois:e.target.value})} style={{ ...inp }}>
                {MOIS.map((m,i)=><option key={i} value={i+1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={lbl}>Année</label>
              <select value={form.annee} onChange={e=>setForm({...form,annee:e.target.value})} style={{ ...inp }}>
                {[2025,2026,2027].map(a=><option key={a}>{a}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display:"flex", gap:"10px" }}>
            <button onClick={generer} disabled={loading} style={{ background:loading?"#a0aec0":"#2c5282", color:"#fff", border:"none", borderRadius:"6px", padding:"9px 22px", cursor:loading?"not-allowed":"pointer", fontSize:"0.875rem", fontFamily:F }}>
              {loading ? "Calcul en cours..." : "Générer la fiche"}
            </button>
            <button onClick={() => navigate("/vacations")} style={{ background:"#fff", color:"#4a5568", border:"1px solid #e2e8f0", borderRadius:"6px", padding:"9px 18px", cursor:"pointer", fontSize:"0.875rem", fontFamily:F }}>Annuler</button>
          </div>
        </div>

        {resultat && (
          <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", padding:"24px", boxShadow:"0 2px 4px rgba(0,0,0,0.02)", marginBottom:"40px" }}>
            <div style={{ fontSize:"0.875rem", fontWeight:"600", color:"#2d3748", marginBottom:"16px" }}>Résultat</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px" }}>
              {[["Montant brut",`${resultat.montant_brut} FCFA`],["Montant net",`${resultat.montant_net} FCFA`]].map(([k,v])=>(
                <div key={k} style={{ background:"#f7fafc", borderRadius:"6px", padding:"14px 16px" }}>
                  <div style={{ fontSize:"0.72rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#718096", marginBottom:"6px" }}>{k}</div>
                  <div style={{ fontWeight:"700", color:"#2c5282", fontSize:"1.1rem" }}>{v}</div>
                </div>
              ))}
            </div>
            <button onClick={() => navigate("/vacations")} style={{ background:"#2c5282", color:"#fff", border:"none", borderRadius:"6px", padding:"8px 18px", cursor:"pointer", fontSize:"0.875rem", fontFamily:F, marginTop:"16px" }}>
              Voir les vacations
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
