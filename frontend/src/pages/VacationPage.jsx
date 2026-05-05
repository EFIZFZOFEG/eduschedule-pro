import React,{useEffect,useState }from "react";
import Navbar from "../components/Navbar";import api from "../services/api";
import {useNavigate }from "react-router-dom";
const F ='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';const statutStyle ={
generee:{bg:"#fefcbf",color:"#744210"},signee_enseignant:{bg:"#bee3f8",color:"#2a4365"},validee_surveillant:{bg:"#e9d8fd",color:"#44337a"},approuvee_comptable:{bg:"#c6f6d5",color:"#22543d"},payee:{bg:"#c6f6d5",color:"#22543d"},
};
export default function VacationPage(){
const [vacations,setVacations]=useState([]);const [loading,setLoading]=useState(true);const [selected,setSelected]=useState(null);const [msg,setMsg]=useState("");const navigate =useNavigate();
useEffect(()=>{api.get("/vacations.php").then(r =>{setVacations(r.data.data ||[]);setLoading(false);});},[]);
const valider =async (id,action)=>{try {await api.post(`/vacations.php?action=${action}&id=${id}`);setMsg("success");setSelected(null);api.get("/vacations.php").then(r =>setVacations(r.data.data ||[]));}catch {setMsg("error");}};
if (loading)return <div style={{display:"flex",justifyContent:"center",alignItems:"center",minHeight:"100vh"}}><div className="spinner-border text-primary"/></div>;
return (
<div style={{minHeight:"100vh",background:"#f8f9fa",fontFamily:F }}>
<Navbar />
<div style={{padding:"0 32px",maxWidth:"1200px",margin:"0 auto"}}>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"24px",marginTop:"20px"}}>
<div>
<h2 style={{fontWeight:"600",fontSize:"1.5rem",color:"#2d3748",margin:0}}>Fiches de Vacation</h2>
<p style={{color:"#718096",fontSize:"0.875rem",margin:0}}>Gestion et validation des fiches de vacation</p>
</div>
<button onClick={()=>navigate("/vacations/generer")}style={{background:"#2c5282",color:"#fff",border:"none",borderRadius:"6px",padding:"10px 20px",fontWeight:"600",cursor:"pointer"}}>
+Generer une vacation
</button></div>
{msg ==="success"&&<div style={{background:"#c6f6d5",border:"1px solid #9ae6b4",borderRadius:"6px",padding:"12px 16px",marginBottom:"16px",color:"#22543d",fontSize:"0.875rem"}}>Action effectuee avec succes.</div>}
{msg.startsWith("error")&&<div style={{background:"#fff5f5",border:"1px solid #feb2b2",borderRadius:"6px",padding:"12px 16px",marginBottom:"16px",color:"#c53030",fontSize:"0.875rem"}}>Erreur lors de la validation.</div>}
<div style={{display:"grid",gridTemplateColumns:"320px 1fr",gap:"20px"}}>
<div style={{background:"#fff",borderRadius:"8px",border:"1px solid #e2e8f0",overflow:"hidden",maxHeight:"calc(100vh - 180px)",overflowY:"auto"}}>
<div style={{padding:"12px 16px",borderBottom:"1px solid #edf2f7",fontWeight:"600",fontSize:"0.875rem",color:"#4a5568"}}>
Fiches ({vacations.length})
</div>
{vacations.length ===0
?<div style={{padding:"32px",textAlign:"center",color:"#718096",fontSize:"0.875rem"}}>Aucune fiche de vacation.</div>
:vacations.map((v,i)=>{
const s =statutStyle[v.statut]||{bg:"#edf2f7",color:"#4a5568"};
return (
<div key={i}onClick={()=>setSelected(v)}style={{padding:"14px 16px",borderBottom:"1px solid #edf2f7",cursor:"pointer",background:selected?.id ===v.id ?"#ebf8ff":"transparent"}}
onMouseEnter={e =>{if(selected?.id !==v.id)e.currentTarget.style.background="#f7fafc";}}
onMouseLeave={e =>{if(selected?.id !==v.id)e.currentTarget.style.background="transparent";}}
>
<div style={{fontWeight:"600",fontSize:"0.875rem",color:"#2d3748"}}>{v.nom} {v.prenom}</div>
<div style={{fontSize:"0.8rem",color:"#718096",marginBottom:"6px"}}>Mois {v.mois}/{v.annee}</div>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
<span style={{fontWeight:"700",fontSize:"0.875rem",color:"#2c5282"}}>{v.montant_net?.toLocaleString()} FCFA</span>
<span style={{display:"inline-block",padding:"2px 8px",borderRadius:"9999px",fontSize:"0.75rem",fontWeight:"600",background:s.bg,color:s.color}}>{v.statut}</span>
</div>
</div>
);
})
}
</div>
<div style={{background:"#fff",borderRadius:"8px",border:"1px solid #e2e8f0",padding:"24px"}}>
{!selected ?<div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100%",color:"#718096",fontSize:"0.875rem"}}>Selectionnez une fiche pour voir le detail</div>
:(
<>
<div style={{fontWeight:"600",fontSize:"1rem",color:"#2d3748",marginBottom:"16px"}}>Fiche #{selected.id}</div>
<div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"12px",marginBottom:"20px"}}>
{[["Periode",`Mois ${selected.mois}/${selected.annee}`],["Montant brut",`${selected.montant_brut?.toLocaleString()} FCFA`],["Montant net",`${selected.montant_net?.toLocaleString()} FCFA`]].map(([k,v])=>{
return (
<div key={k}style={{background:"#f7fafc",borderRadius:"6px",padding:"12px"}}>
<div style={{fontSize:"0.72rem",fontWeight:"700",textTransform:"uppercase",color:"#718096",marginBottom:"4px",letterSpacing:"0.5px"}}>{k}</div>
<div style={{fontWeight:"600",color:"#2c5282",fontSize:"0.9rem"}}>{v}</div>
</div>
);})}
</div>
<div style={{display:"flex",gap:"10px",flexWrap:"wrap"}}>
{selected.statut ==="signee_enseignant"&&(
<button onClick={()=>valider(selected.id,"valider")}style={{background:"#2c5282",color:"#fff",border:"none",borderRadius:"6px",padding:"8px 16px",fontWeight:"600",cursor:"pointer",fontSize:"0.85rem"}}>
Valider (Surveillant)
</button>
)}
{selected.statut ==="validee_surveillant"&&(
<button onClick={()=>valider(selected.id,"approuver")}style={{background:"#2c5282",color:"#fff",border:"none",borderRadius:"6px",padding:"8px 16px",fontWeight:"600",cursor:"pointer",fontSize:"0.85rem"}}>
Approuver (Comptable)
</button>
)}
{/* 🔥 LIEN PDF DIRECT - PAS DE COMPOSANT */}
<a href={`http://localhost/eduschedule_pro/backend/api/export_pdf.php?type=vacation&id=${selected.id}`} target="_blank" rel="noreferrer" style={{display:"inline-block",background:"#fff",color:"#c53030",border:"1px solid #feb2b2",borderRadius:"6px",padding:"8px 16px",fontSize:"0.85rem",fontWeight:"600",textDecoration:"none"}}>
📄 Telecharger PDF
</a>
</div>
</>
)}
</div>
</div>
<div style={{height:"40px"}}/></div>
</div>);}
