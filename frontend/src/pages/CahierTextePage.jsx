import React,{useEffect,useRef,useState }from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import {useNavigate }from "react-router-dom";import {useAuth }from "../context/AuthContext";
const F ='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';
const statutStyle ={
brouillon:{bg:"#fefcbf",color:"#744210",label:"Brouillon"},signe_delegue:{bg:"#bee3f8",color:"#2a4365",label:"Signe delegue"},cloture:{bg:"#c6f6d5",color:"#22543d",label:"Cloture"},
};
export default function CahierTextePage(){
const [cahiers,setCahiers]=useState([]);
const [selected,setSelected]=useState(null);
const [loading,setLoading]=useState(true);
const [sigMode,setSigMode]=useState(null);
const [msg,setMsg]=useState("");
const [heureFinMode,setHeureFinMode]=useState(false);
const [heureFin,setHeureFin]=useState("");
const canvasRef =useRef(null);
const drawing =useRef(false);
const navigate =useNavigate();
const {utilisateur }=useAuth();

const charger =()=>{setLoading(true);api.get("/cahiers.php").then(r =>{setCahiers(r.data.data ||[]);setLoading(false);}).catch(()=>setLoading(false));};
useEffect(()=>{charger();},[]);

const startDraw =(e)=>{drawing.current=true;const ctx =canvasRef.current.getContext("2d");ctx.beginPath();ctx.moveTo(e.nativeEvent.offsetX,e.nativeEvent.offsetY);};
const draw =(e)=>{if (!drawing.current)return;const ctx =canvasRef.current.getContext("2d");ctx.lineTo(e.nativeEvent.offsetX,e.nativeEvent.offsetY);ctx.strokeStyle="#2c5282";ctx.lineWidth=2;ctx.stroke();};
const stopDraw =()=>{drawing.current=false;};
const clearCanvas =()=>{const ctx =canvasRef.current.getContext("2d");ctx.clearRect(0,0,canvasRef.current.width,canvasRef.current.height);};

const signer =async (type)=>{const sig =canvasRef.current.toDataURL("image/png");try {await api.post(`/cahiers.php?action=signer&id=${selected.id}`,{signature_base64:sig,type_signataire:type});setMsg("success:Signature "+(type ==="delegue"?"du delegue":"de l'enseignant")+" enregistree.");setSigMode(null);charger();}catch (e){setMsg("error:"+(e.response?.data?.message ||"Erreur lors de la signature."));}};

const cloturerSeance =async ()=>{if (!heureFin){setMsg("error:Veuillez saisir l'heure de fin.");return;}const sig =canvasRef.current?.toDataURL("image/png")||"";try {await api.post(`/cahiers.php?action=cloture&id=${selected.id}`,{heure_fin:heureFin,signature_base64:sig,});setMsg("success:Seance cloturee. La fiche est verrouillee.");setHeureFinMode(false);setSigMode(null);charger();}catch (e){setMsg("error:"+(e.response?.data?.message ||"Erreur lors de la cloture."));}};

const peutSignerDelegue =selected &&selected.statut ==="brouillon"&&utilisateur?.role ==="delegue";
const peutSignerEnseignant =selected &&selected.statut ==="signe_delegue"&&utilisateur?.role ==="enseignant";
const peutCloturerAdmin =selected &&selected.statut ==="signe_delegue"&&utilisateur?.role ==="administrateur";
const estVerrouille =selected &&selected.statut ==="cloture";

if (loading)return (
<div style={{display:"flex",justifyContent:"center",alignItems:"center",minHeight:"100vh"}}>
<div className="spinner-border text-primary"/>
</div>
);
return (
<div style={{minHeight:"100vh",background:"#f8f9fa",fontFamily:F }}><Navbar />
<div style={{padding:"0 32px",maxWidth:"1200px",margin:"0 auto"}}>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"24px",marginTop:"20px"}}>
<div>
<h2 style={{fontWeight:"600",fontSize:"1.5rem",color:"#2d3748",margin:0}}>Cahiers de Texte</h2>
<p style={{color:"#718096",fontSize:"0.875rem",margin:0}}>Suivi pedagogique des seances</p>
</div>{utilisateur?.role ==="delegue"&&(
<button onClick={()=>navigate("/cahiers/nouveau")}style={{background:"#2c5282",color:"#fff",border:"none",borderRadius:"6px",padding:"10px 20px",fontWeight:"600",cursor:"pointer"}}>
+Nouveau cahier
</button>
)}</div>
{msg.startsWith("success")&&(
<div style={{background:"#c6f6d5",border:"1px solid #9ae6b4",borderRadius:"6px",padding:"12px 16px",marginBottom:"16px",color:"#22543d",fontSize:"0.875rem"}}>
{msg.replace("success:","")}
</div>
)}
{msg.startsWith("error")&&(
<div style={{background:"#fff5f5",border:"1px solid #feb2b2",borderRadius:"6px",padding:"12px 16px",marginBottom:"16px",color:"#c53030",fontSize:"0.875rem"}}>
{msg.replace("error:","")}
</div>
)}
<div style={{display:"grid",gridTemplateColumns:"300px 1fr",gap:"20px"}}>
<div style={{background:"#fff",borderRadius:"8px",border:"1px solid #e2e8f0",overflow:"hidden",maxHeight:"calc(100vh - 180px)",overflowY:"auto"}}>
<div style={{padding:"12px 16px",borderBottom:"1px solid #edf2f7",fontWeight:"600",fontSize:"0.875rem",color:"#4a5568"}}>
Cahiers
</div>
{cahiers.length ===0
?<div style={{padding:"32px",textAlign:"center",color:"#718096",fontSize:"0.875rem"}}>Aucun cahier de texte.</div>
:cahiers.map((c,i)=>{
const s =statutStyle[c.statut]||{bg:"#edf2f7",color:"#4a5568",label:c.statut};
return (
<div key={i}onClick={()=>{setSelected(c);setMsg("");setSigMode(null);setHeureFinMode(false);}}style={{padding:"14px 16px",borderBottom:"1px solid #edf2f7",cursor:"pointer",background:selected?.id ===c.id ?"#ebf8ff":"transparent"}}
onMouseEnter={e =>{if (selected?.id !==c.id)e.currentTarget.style.background="#f7fafc";}}
onMouseLeave={e =>{if (selected?.id !==c.id)e.currentTarget.style.background="transparent";}}
>
<div style={{fontWeight:"600",fontSize:"0.875rem",color:"#2d3748"}}>{c.titre_cours}</div>
<div style={{fontSize:"0.78rem",color:"#718096",marginBottom:"6px"}}>{c.matiere} — {c.classe}</div>
<span style={{display:"inline-block",padding:"2px 8px",borderRadius:"9999px",fontSize:"0.75rem",fontWeight:"600",background:s.bg,color:s.color}}>{s.label}</span>
</div>
);
})
}
</div>
<div style={{background:"#fff",borderRadius:"8px",border:"1px solid #e2e8f0",padding:"24px"}}>
{!selected ?(
<div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100%",color:"#718096",fontSize:"0.875rem"}}>Selectionnez un cahier pour voir le detail</div>
):(
<>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"16px"}}>
<div style={{fontWeight:"600",fontSize:"1rem",color:"#2d3748"}}>{selected.titre_cours}</div>
<div style={{display:"flex",alignItems:"center",gap:"8px"}}>
{estVerrouille &&<span style={{fontSize:"0.75rem",color:"#718096"}}>🔒</span>}
<span style={{display:"inline-block",padding:"2px 10px",borderRadius:"9999px",fontSize:"0.75rem",fontWeight:"600",background:statutStyle[selected.statut]?.bg,color:statutStyle[selected.statut]?.color}}>
{statutStyle[selected.statut]?.label ||selected.statut}
</span>
</div>
</div>
<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",marginBottom:"16px"}}>
{[
["Matiere",selected.matiere],
["Enseignant",`${selected.nom} ${selected.prenom}`],
["Jour",selected.jour],
["Horaire",`${selected.heure_debut?.slice(0,5)}—${selected.heure_fin?.slice(0,5)}`],
].map(([k,v])=>(
<div key={k}style={{background:"#f7fafc",borderRadius:"6px",padding:"12px"}}>
<div style={{fontSize:"0.7rem",fontWeight:"700",textTransform:"uppercase",color:"#718096",marginBottom:"4px",letterSpacing:"0.5px"}}>{k}</div>
<div style={{fontWeight:"600",color:"#2c5282",fontSize:"0.9rem"}}>{v}</div>
</div>
))}
</div>
{selected.niveau_avancement &&(
<div style={{background:"#f7fafc",borderRadius:"6px",padding:"12px",marginBottom:"16px"}}>
<div style={{fontSize:"0.7rem",fontWeight:"700",textTransform:"uppercase",color:"#718096",marginBottom:"4px",letterSpacing:"0.5px"}}>Avancement</div>
<div style={{fontSize:"0.875rem",color:"#4a5568"}}>{selected.niveau_avancement}</div>
</div>
)}
{selected.observations &&(
<div style={{background:"#fffaf0",borderRadius:"6px",padding:"12px",marginBottom:"16px"}}>
<div style={{fontSize:"0.7rem",fontWeight:"700",textTransform:"uppercase",color:"#718096",marginBottom:"4px",letterSpacing:"0.5px"}}>Observations</div>
<div style={{fontSize:"0.875rem",color:"#744210"}}>{selected.observations}</div>
</div>
)}
<div style={{display:"flex",gap:"10px",flexWrap:"wrap"}}>
{peutSignerDelegue &&(
<button onClick={()=>{setSigMode("delegue");setHeureFinMode(false);}}style={{background:"#2c5282",color:"#fff",border:"none",borderRadius:"6px",padding:"8px 16px",fontWeight:"600",cursor:"pointer",fontSize:"0.85rem"}}>
Signer (Delegue)
</button>
)}
{peutSignerEnseignant &&(
<button onClick={()=>{setHeureFinMode(true);setSigMode("enseignant");}}style={{background:"#2c5282",color:"#fff",border:"none",borderRadius:"6px",padding:"8px 16px",fontWeight:"600",cursor:"pointer",fontSize:"0.85rem"}}>
Cloturer la seance
</button>
)}
{peutCloturerAdmin &&(
<button onClick={()=>{setHeureFinMode(true);setSigMode("enseignant");}}style={{background:"#744210",color:"#fff",border:"none",borderRadius:"6px",padding:"8px 16px",fontWeight:"600",cursor:"pointer",fontSize:"0.85rem"}}>
Cloturer (Admin)
</button>
)}
{/* 🔥 LIEN PDF DIRECT - PAS DE COMPOSANT */}
<a href={`http://localhost/eduschedule_pro/backend/api/export_pdf.php?type=cahier&id=${selected.id}`} target="_blank" rel="noreferrer" style={{display:"inline-block",background:"#fff",color:"#c53030",border:"1px solid #feb2b2",borderRadius:"6px",padding:"8px 16px",fontSize:"0.85rem",fontWeight:"600",textDecoration:"none"}}>
📄 PDF
</a>
{estVerrouille &&(
<div style={{fontSize:"0.8rem",color:"#718096",alignSelf:"center"}}>Cette fiche est verrouillee.</div>
)}
</div>
{heureFinMode &&(
<div style={{background:"#f7fafc",borderRadius:"8px",border:"1px solid #e2e8f0",padding:"16px",marginTop:"16px"}}>
<div style={{fontSize:"0.75rem",fontWeight:"700",textTransform:"uppercase",color:"#718096",marginBottom:"8px"}}>Heure de fin reelle</div>
<input type="time" value={heureFin} onChange={e =>setHeureFin(e.target.value)} style={{border:"1px solid #e2e8f0",borderRadius:"6px",padding:"8px 12px",fontSize:"0.875rem"}}/>
</div>
)}
{sigMode &&(
<div style={{background:"#f7fafc",borderRadius:"8px",border:"1px solid #e2e8f0",padding:"16px",marginTop:"16px"}}>
<div style={{fontSize:"0.75rem",fontWeight:"700",textTransform:"uppercase",color:"#718096",marginBottom:"8px"}}>Signature — {sigMode ==="delegue"?"Delegue de classe":"Enseignant"}</div>
<div style={{fontSize:"0.78rem",color:"#718096",marginBottom:"12px"}}>Dessinez votre signature dans le cadre ci-dessous.</div>
<canvas ref={canvasRef} width={440} height={130} onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw} style={{border:"1px solid #e2e8f0",borderRadius:"6px",cursor:"crosshair",background:"#fff"}}/>
<div style={{display:"flex",gap:"8px",marginTop:"12px"}}>
<button onClick={clearCanvas} style={{background:"#fff",color:"#4a5568",border:"1px solid #e2e8f0",borderRadius:"6px",padding:"6px 12px",fontSize:"0.8rem",cursor:"pointer"}}>Effacer</button>
{sigMode ==="enseignant"&&heureFinMode ?(
<button onClick={cloturerSeance} style={{background:"#2c5282",color:"#fff",border:"none",borderRadius:"6px",padding:"6px 12px",fontSize:"0.8rem",cursor:"pointer"}}>Confirmer et cloturer</button>
):(
<button onClick={()=>signer(sigMode)} style={{background:"#2c5282",color:"#fff",border:"none",borderRadius:"6px",padding:"6px 12px",fontSize:"0.8rem",cursor:"pointer"}}>Valider la signature</button>
)}
<button onClick={()=>{setSigMode(null);setHeureFinMode(false);clearCanvas();}} style={{background:"#fff",color:"#c53030",border:"1px solid #feb2b2",borderRadius:"6px",padding:"6px 12px",fontSize:"0.8rem",cursor:"pointer"}}>Annuler</button>
</div>
</div>
)}
</>
)}
</div>
</div>
<div style={{height:"40px"}}/></div>
</div>
);
}
