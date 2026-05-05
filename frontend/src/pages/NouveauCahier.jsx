import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const F = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const lbl = { display:"block", fontSize:"0.75rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#4a5568", marginBottom:"6px" };
const inp = { width:"100%", border:"1px solid #e2e8f0", borderRadius:"6px", padding:"8px 12px", fontSize:"0.875rem", outline:"none", fontFamily:F, boxSizing:"border-box" };

export default function NouveauCahier() {
  const [creneaux, setCreneaux]   = useState([]);
  const [form, setForm]           = useState({ id_creneau:"", titre_cours:"", niveau_avancement:"", observations:"", contenu_json:{ points:[""] }, travaux:[] });
  const [loading, setLoading]     = useState(false);
  const [msg, setMsg]             = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/emploi_temps.php").then(r => {
      const all = r.data.data || [];
      setCreneaux(all.flatMap(et => (et.creneaux||[]).filter(c => c.statut === "en_cours")));
    });
  }, []);

  const modifierPoint = (i,v) => { const p=[...form.contenu_json.points]; p[i]=v; setForm({...form,contenu_json:{points:p}}); };
  const modifierTravail = (i,k,v) => { const t=[...form.travaux]; t[i][k]=v; setForm({...form,travaux:t}); };

  const enregistrer = async () => {
    if (!form.id_creneau || !form.titre_cours) { setMsg("error:Créneau et titre sont obligatoires."); return; }
    setLoading(true);
    try {
      await api.post("/cahiers.php", form);
      setMsg("success");
      setTimeout(() => navigate("/cahiers"), 1500);
    } catch (e) { setMsg("error:" + (e.response?.data?.message || "Erreur.")); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:"100vh", background:"#f8f9fa", fontFamily:F }}>
      <Navbar />
      <div style={{ padding:"0 32px", maxWidth:"760px", margin:"0 auto" }}>

        <div style={{ marginTop:"28px", marginBottom:"28px" }}>
          <h2 style={{ fontWeight:"600", fontSize:"1.5rem", color:"#2d3748", margin:"0 0 4px" }}>Nouveau cahier de texte</h2>
          <p style={{ color:"#718096", fontSize:"0.875rem", margin:0 }}>Saisie pédagogique de la séance</p>
        </div>

        {msg === "success" && <div style={{ background:"#c6f6d5", border:"1px solid #9ae6b4", borderRadius:"6px", padding:"10px 14px", marginBottom:"16px", color:"#22543d", fontSize:"0.875rem" }}>Cahier créé avec succès.</div>}
        {msg.startsWith("error") && <div style={{ background:"#fff5f5", border:"1px solid #feb2b2", borderRadius:"6px", padding:"10px 14px", marginBottom:"16px", color:"#c53030", fontSize:"0.875rem" }}>{msg.replace("error:","")}</div>}

        {/* Infos séance */}
        <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", padding:"24px", marginBottom:"16px", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" }}>
          <div style={{ fontSize:"0.875rem", fontWeight:"600", color:"#2d3748", marginBottom:"16px" }}>Séance</div>
          <div style={{ marginBottom:"14px" }}>
            <label style={lbl}>Séance en cours</label>
            <select value={form.id_creneau} onChange={e=>setForm({...form,id_creneau:e.target.value})} style={{ ...inp }}>
              <option value="">— Sélectionner la séance —</option>
              {creneaux.map(c=><option key={c.id} value={c.id}>{c.jour} {c.heure_debut?.slice(0,5)} — {c.matiere}</option>)}
            </select>
            {creneaux.length===0 && <div style={{ fontSize:"0.8rem", color:"#c05621", marginTop:"6px" }}>Aucune séance en cours. L'enseignant doit d'abord pointer.</div>}
          </div>
          <div style={{ marginBottom:"14px" }}>
            <label style={lbl}>Titre du cours</label>
            <input value={form.titre_cours} onChange={e=>setForm({...form,titre_cours:e.target.value})} style={inp} placeholder="Ex: Introduction aux Réseaux Mobiles 4G/5G" />
          </div>
          <div style={{ marginBottom:"14px" }}>
            <label style={lbl}>Niveau d'avancement</label>
            <input value={form.niveau_avancement} onChange={e=>setForm({...form,niveau_avancement:e.target.value})} style={inp} placeholder="Ex: Chapitre 2 sur 6 — 33%" />
          </div>
          <div>
            <label style={lbl}>Observations</label>
            <textarea value={form.observations} onChange={e=>setForm({...form,observations:e.target.value})} style={{ ...inp, resize:"vertical", minHeight:"72px" }} placeholder="Incidents, retards, absences..." />
          </div>
        </div>

        {/* Points vus */}
        <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", padding:"24px", marginBottom:"16px", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"16px" }}>
            <div style={{ fontSize:"0.875rem", fontWeight:"600", color:"#2d3748" }}>Points vus dans le cours</div>
            <button onClick={() => setForm({...form,contenu_json:{points:[...form.contenu_json.points,""]}})} style={{ background:"#fff", color:"#2c5282", border:"1px solid #bee3f8", borderRadius:"6px", padding:"5px 12px", cursor:"pointer", fontSize:"0.8rem", fontFamily:F }}>+ Ajouter</button>
          </div>
          {form.contenu_json.points.map((p,i) => (
            <input key={i} value={p} onChange={e=>modifierPoint(i,e.target.value)} style={{ ...inp, marginBottom:"8px" }} placeholder={`Point ${i+1}...`} />
          ))}
        </div>

        {/* Travaux */}
        <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", padding:"24px", marginBottom:"20px", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"16px" }}>
            <div style={{ fontSize:"0.875rem", fontWeight:"600", color:"#2d3748" }}>Travaux demandés</div>
            <button onClick={() => setForm({...form,travaux:[...form.travaux,{description:"",date_limite:"",type:"devoir"}]})} style={{ background:"#fff", color:"#2c5282", border:"1px solid #bee3f8", borderRadius:"6px", padding:"5px 12px", cursor:"pointer", fontSize:"0.8rem", fontFamily:F }}>+ Ajouter</button>
          </div>
          {form.travaux.map((t,i) => (
            <div key={i} style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr", gap:"10px", marginBottom:"10px", padding:"12px", background:"#f7fafc", borderRadius:"6px", border:"1px solid #e2e8f0" }}>
              <input value={t.description} onChange={e=>modifierTravail(i,"description",e.target.value)} style={inp} placeholder="Description..." />
              <input type="date" value={t.date_limite} onChange={e=>modifierTravail(i,"date_limite",e.target.value)} style={inp} />
              <select value={t.type} onChange={e=>modifierTravail(i,"type",e.target.value)} style={{ ...inp }}>
                {["devoir","exercice","projet","expose","autre"].map(t2=><option key={t2}>{t2}</option>)}
              </select>
            </div>
          ))}
        </div>

        <div style={{ display:"flex", gap:"10px", paddingBottom:"40px" }}>
          <button onClick={enregistrer} disabled={loading} style={{ background:loading?"#a0aec0":"#2c5282", color:"#fff", border:"none", borderRadius:"6px", padding:"10px 24px", cursor:loading?"not-allowed":"pointer", fontSize:"0.875rem", fontFamily:F }}>
            {loading ? "Enregistrement..." : "Enregistrer le cahier"}
          </button>
          <button onClick={() => navigate("/cahiers")} style={{ background:"#fff", color:"#4a5568", border:"1px solid #e2e8f0", borderRadius:"6px", padding:"10px 18px", cursor:"pointer", fontSize:"0.875rem", fontFamily:F }}>Annuler</button>
        </div>

      </div>
    </div>
  );
}
