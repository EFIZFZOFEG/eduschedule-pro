import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const F = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const JOURS = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];
const lbl = { display:"block", fontSize:"0.75rem", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.05em", color:"#4a5568", marginBottom:"6px" };
const inp = { width:"100%", border:"1px solid #e2e8f0", borderRadius:"6px", padding:"8px 12px", fontSize:"0.875rem", outline:"none", fontFamily:F, boxSizing:"border-box" };

export default function NouvelEmploiTemps() {
  const [classes, setClasses]         = useState([]);
  const [matieres, setMatieres]       = useState([]);
  const [enseignants, setEnseignants] = useState([]);
  const [salles, setSalles]           = useState([]);
  const [classeId, setClasseId]       = useState("");
  const [semaine, setSemaine]         = useState("");
  const [creneaux, setCreneaux]       = useState([]);
  const [loading, setLoading]         = useState(false);
  const [msg, setMsg]                 = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/classes.php").then(r => setClasses(r.data.data || []));
    api.get("/matieres.php").then(r => setMatieres(r.data.data || []));
    api.get("/enseignants.php").then(r => setEnseignants(r.data.data || []));
    api.get("/salles.php").then(r => setSalles(r.data.data || []));
  }, []);

  const ajouterCreneau = () => setCreneaux([...creneaux, { jour:"Lundi", heure_debut:"08:00", heure_fin:"10:00", id_matiere:"", id_enseignant:"", id_salle:"" }]);
  const supprimerCreneau = (i) => setCreneaux(creneaux.filter((_,idx) => idx !== i));
  const modifierCreneau = (i,k,v) => { const c=[...creneaux]; c[i][k]=v; setCreneaux(c); };

  const enregistrer = async () => {
    if (!classeId || !semaine || creneaux.length === 0) { setMsg("error:Veuillez remplir tous les champs et ajouter au moins un créneau."); return; }
    setLoading(true);
    try {
      await api.post("/emploi_temps.php", { id_classe:classeId, semaine_debut:semaine, creneaux });
      setMsg("success");
      setTimeout(() => navigate("/emploi-temps"), 1500);
    } catch (e) { setMsg("error:" + (e.response?.data?.message || "Erreur.")); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:"100vh", background:"#f8f9fa", fontFamily:F }}>
      <Navbar />
      <div style={{ padding:"0 32px", maxWidth:"1100px", margin:"0 auto" }}>

        <div style={{ marginTop:"28px", marginBottom:"28px" }}>
          <h2 style={{ fontWeight:"600", fontSize:"1.5rem", color:"#2d3748", margin:"0 0 4px" }}>Nouvel emploi du temps</h2>
          <p style={{ color:"#718096", fontSize:"0.875rem", margin:0 }}>Création du planning hebdomadaire</p>
        </div>

        {msg === "success" && <div style={{ background:"#c6f6d5", border:"1px solid #9ae6b4", borderRadius:"6px", padding:"10px 14px", marginBottom:"16px", color:"#22543d", fontSize:"0.875rem" }}>Emploi du temps créé avec succès.</div>}
        {msg.startsWith("error") && <div style={{ background:"#fff5f5", border:"1px solid #feb2b2", borderRadius:"6px", padding:"10px 14px", marginBottom:"16px", color:"#c53030", fontSize:"0.875rem" }}>{msg.replace("error:","")}</div>}

        {/* Infos générales */}
        <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", padding:"24px", marginBottom:"20px", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" }}>
          <div style={{ fontSize:"0.875rem", fontWeight:"600", color:"#2d3748", marginBottom:"16px" }}>Informations générales</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px" }}>
            <div>
              <label style={lbl}>Classe</label>
              <select value={classeId} onChange={e=>setClasseId(e.target.value)} style={{ ...inp }}>
                <option value="">— Choisir une classe —</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
              </select>
            </div>
            <div>
              <label style={lbl}>Semaine (lundi)</label>
              <input type="date" value={semaine} onChange={e=>setSemaine(e.target.value)} style={inp} />
            </div>
          </div>
        </div>

        {/* Créneaux */}
        <div style={{ background:"#fff", borderRadius:"8px", border:"1px solid #e2e8f0", padding:"24px", marginBottom:"20px", boxShadow:"0 2px 4px rgba(0,0,0,0.02)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"20px" }}>
            <div style={{ fontSize:"0.875rem", fontWeight:"600", color:"#2d3748" }}>Créneaux ({creneaux.length})</div>
            <button onClick={ajouterCreneau} style={{ background:"#2c5282", color:"#fff", border:"none", borderRadius:"6px", padding:"7px 16px", cursor:"pointer", fontSize:"0.8rem", fontFamily:F }}>+ Ajouter un créneau</button>
          </div>

          {creneaux.length === 0 && (
            <div style={{ textAlign:"center", padding:"32px", color:"#718096", fontSize:"0.875rem", background:"#f7fafc", borderRadius:"6px", border:"1px dashed #e2e8f0" }}>
              Aucun créneau. Cliquez sur "+ Ajouter un créneau".
            </div>
          )}

          {creneaux.map((c,i) => (
            <div key={i} style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr 1fr 1fr auto", gap:"12px", alignItems:"end", marginBottom:"12px", padding:"16px", background:"#f7fafc", borderRadius:"6px", border:"1px solid #e2e8f0" }}>
              <div>
                <label style={lbl}>Jour</label>
                <select value={c.jour} onChange={e=>modifierCreneau(i,"jour",e.target.value)} style={{ ...inp }}>{JOURS.map(j=><option key={j}>{j}</option>)}</select>
              </div>
              <div>
                <label style={lbl}>Début</label>
                <input type="time" value={c.heure_debut} onChange={e=>modifierCreneau(i,"heure_debut",e.target.value)} style={inp} />
              </div>
              <div>
                <label style={lbl}>Fin</label>
                <input type="time" value={c.heure_fin} onChange={e=>modifierCreneau(i,"heure_fin",e.target.value)} style={inp} />
              </div>
              <div>
                <label style={lbl}>Matière</label>
                <select value={c.id_matiere} onChange={e=>modifierCreneau(i,"id_matiere",e.target.value)} style={{ ...inp }}>
                  <option value="">—</option>
                  {matieres.map(m=><option key={m.id} value={m.id}>{m.libelle}</option>)}
                </select>
              </div>
              <div>
                <label style={lbl}>Enseignant</label>
                <select value={c.id_enseignant} onChange={e=>modifierCreneau(i,"id_enseignant",e.target.value)} style={{ ...inp }}>
                  <option value="">—</option>
                  {enseignants.map(e2=><option key={e2.id} value={e2.id}>{e2.nom} {e2.prenom}</option>)}
                </select>
              </div>
              <div>
                <label style={lbl}>Salle</label>
                <select value={c.id_salle} onChange={e=>modifierCreneau(i,"id_salle",e.target.value)} style={{ ...inp }}>
                  <option value="">—</option>
                  {salles.map(s=><option key={s.id} value={s.id}>{s.libelle}</option>)}
                </select>
              </div>
              <button onClick={() => supprimerCreneau(i)} style={{ background:"#fff", color:"#c53030", border:"1px solid #fed7d7", borderRadius:"6px", padding:"8px 12px", cursor:"pointer", fontFamily:F, fontSize:"0.8rem" }}>Sup.</button>
            </div>
          ))}
        </div>

        <div style={{ display:"flex", gap:"10px", paddingBottom:"40px" }}>
          <button onClick={enregistrer} disabled={loading} style={{ background: loading?"#a0aec0":"#2c5282", color:"#fff", border:"none", borderRadius:"6px", padding:"10px 24px", cursor: loading?"not-allowed":"pointer", fontSize:"0.875rem", fontFamily:F }}>
            {loading ? "Enregistrement..." : "Enregistrer le planning"}
          </button>
          <button onClick={() => navigate("/emploi-temps")} style={{ background:"#fff", color:"#4a5568", border:"1px solid #e2e8f0", borderRadius:"6px", padding:"10px 20px", cursor:"pointer", fontSize:"0.875rem", fontFamily:F }}>Annuler</button>
        </div>

      </div>
    </div>
  );
}
