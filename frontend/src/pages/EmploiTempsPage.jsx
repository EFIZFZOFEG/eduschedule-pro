import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

export default function EmploiTempsPage() {
  const [classes, setClasses]   = useState([]);
  const [classeId, setClasseId] = useState("");
  const [plannings, setPlannings] = useState([]); // tous les plannings de la classe
  const [planningId, setPlanningId] = useState(""); // planning sélectionné
  const [planning, setPlanning]   = useState(null);
  const [loading, setLoading]     = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/classes.php")
      .then(r => setClasses(r.data.data || []))
      .catch(err => console.error("Erreur chargement classes:", err));
  }, []);

  // Quand on choisit une classe → charger la liste des plannings disponibles
  const chargerPlannings = (idClasse) => {
    setClasseId(idClasse);
    setPlanning(null);
    setPlannings([]);
    setPlanningId("");
    if (!idClasse) return;
    setLoading(true);
    api.get(`/emploi_temps.php?id_classe=${idClasse}`)
      .then(r => {
        const data = r.data.data || [];
        setPlannings(data);
        // Sélectionner automatiquement le plus récent
        if (data.length > 0) {
          setPlanningId(data[0].id);
          chargerDetail(data[0].id);
        } else {
          setLoading(false);
        }
      })
      .catch(() => setLoading(false));
  };

  // Charger le détail complet d'un planning (avec créneaux)
  const chargerDetail = (id) => {
    setLoading(true);
    api.get(`/emploi_temps.php?id=${id}`)
      .then(r => {
        setPlanning(r.data.data || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const getTrancheHoraire = (heureDebut) => {
    if (!heureDebut) return 0;
    const parts = heureDebut.split(":");
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    const minutes = h * 60 + m;
    if (minutes >= 450 && minutes < 600) return 0;  // 7h30 - 10h
    if (minutes >= 600 && minutes < 840) return 1;  // 10h - 14h
    return 2;                                        // 14h+
  };

  const getCreneauxOrganises = () => {
    const organise = {};
    JOURS.forEach(jour => { organise[jour] = { 0: [], 1: [], 2: [] }; });
    if (!planning?.creneaux) return organise;
    planning.creneaux.forEach(creneau => {
      const tranche = getTrancheHoraire(creneau.heure_debut);
      if (organise[creneau.jour]) organise[creneau.jour][tranche].push(creneau);
    });
    return organise;
  };

  const creneauxOrganises = getCreneauxOrganises();

  // Calculer les dates de la semaine du planning
  const getDatesJours = () => {
    if (!planning?.semaine_debut) return JOURS.map((j,i) => ({ jour: j, date: "" }));
    const lundi = new Date(planning.semaine_debut);
    return JOURS.map((jour, i) => {
      const d = new Date(lundi);
      d.setDate(lundi.getDate() + i);
      return { jour, date: d.getDate() };
    });
  };

  const datesJours = getDatesJours();

  // Formater la semaine pour l'affichage
  const formatSemaine = () => {
    if (!planning?.semaine_debut) return "";
    const lundi = new Date(planning.semaine_debut);
    const samedi = new Date(lundi);
    samedi.setDate(lundi.getDate() + 5);
    const opts = { day: "numeric", month: "long", year: "numeric" };
    return `DU ${lundi.toLocaleDateString("fr-FR", opts).toUpperCase()} AU ${samedi.toLocaleDateString("fr-FR", opts).toUpperCase()}`;
  };

  return (
    <div style={{ minHeight: "100vh", background: "#fff", fontFamily: "'Times New Roman', Georgia, serif" }}>
      <Navbar />

      <div style={{ padding: "40px 60px", maxWidth: "1400px", margin: "0 auto" }}>

        {/* Titre */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h1 style={{ fontFamily: "'Brush Script MT', 'Segoe Script', cursive", fontSize: "2.5rem", fontWeight: "normal", color: "#333", marginBottom: "10px", fontStyle: "italic" }}>
            Emploi du temps
          </h1>
        </div>

        {/* Filtres */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "24px", alignItems: "center", justifyContent: "center", flexWrap: "wrap" }}>
          {/* Choix classe */}
          <select
            value={classeId}
            onChange={e => chargerPlannings(e.target.value)}
            style={{ padding: "10px 16px", borderRadius: "4px", border: "1px solid #ccc", fontFamily: "Georgia, serif", fontSize: "0.9rem", outline: "none", minWidth: "200px" }}
          >
            <option value="">— Choisir une classe —</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
          </select>

          {/* Choix semaine si plusieurs plannings */}
          {plannings.length > 1 && (
            <select
              value={planningId}
              onChange={e => { setPlanningId(e.target.value); chargerDetail(e.target.value); }}
              style={{ padding: "10px 16px", borderRadius: "4px", border: "1px solid #ccc", fontFamily: "Georgia, serif", fontSize: "0.9rem", outline: "none" }}
            >
              {plannings.map(p => (
                <option key={p.id} value={p.id}>Semaine du {p.semaine_debut}</option>
              ))}
            </select>
          )}

          {/* Bouton créer (admin) */}
          <button
            onClick={() => navigate("/emploi-temps/nouveau")}
            style={{ background: "#0d47a1", color: "#fff", border: "none", borderRadius: "4px", padding: "10px 20px", cursor: "pointer", fontFamily: "Georgia, serif", fontSize: "0.8rem", letterSpacing: "1px" }}
          >
            + NOUVEAU
          </button>
        </div>

        {loading && <div style={{ textAlign: "center", padding: "60px" }}><div className="spinner-border text-success" /></div>}

        {!loading && planning && (
          <div>
            <h3 style={{ textAlign: "center", fontSize: "0.9rem", fontWeight: "bold", marginBottom: "20px", letterSpacing: "1px", textTransform: "uppercase" }}>
              EMPLOI DU TEMPS — {planning.classe_libelle?.toUpperCase()} — {formatSemaine()}
            </h3>

            <table style={{ width: "100%", borderCollapse: "collapse", border: "2px solid #333", fontSize: "0.75rem" }}>
              <thead>
                <tr style={{ background: "#f5f5f5" }}>
                  <th style={{ padding: "12px 8px", border: "1px solid #333", width: "80px", background: "#fff" }}>Horaire</th>
                  {datesJours.map(({ jour, date }) => (
                    <th key={jour} style={{ padding: "12px 8px", border: "1px solid #333", background: "#fff", minWidth: "140px" }}>
                      {jour} {date}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: "7h30\nà\n9h30",   id: 0 },
                  { label: "10h\nà\n12h15",   id: 1 },
                  { label: "14h\nà\n17h",     id: 2 },
                ].map(trancheRow => (
                  <tr key={trancheRow.id}>
                    <td style={{ padding: "20px 8px", border: "1px solid #333", textAlign: "center", fontWeight: "500", whiteSpace: "pre-line" }}>
                      {trancheRow.label}
                    </td>
                    {JOURS.map(jour => {
                      const creneau = creneauxOrganises[jour][trancheRow.id][0];
                      return (
                        <td key={`${jour}-${trancheRow.id}`} style={{ padding: "10px", border: "1px solid #333", height: "100px", background: creneau ? "#f9f9f9" : "#fff" }}>
                          {creneau && (
                            <div style={{ textAlign: "center" }}>
                              <div style={{ fontWeight: "bold", fontSize: "0.7rem" }}>
                                [{creneau.heure_debut?.slice(0,5)} : {creneau.heure_fin?.slice(0,5)}]
                              </div>
                              <div style={{ margin: "4px 0", fontSize: "0.75rem" }}>{creneau.matiere}</div>
                              <div style={{ fontStyle: "italic", fontSize: "0.7rem" }}>{creneau.prenom} {creneau.nom}</div>
                              <div style={{ fontSize: "0.65rem", color: "#666" }}>{creneau.salle}</div>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: "50px", textAlign: "center", fontSize: "0.85rem", color: "#333" }}>
              <strong>ISGE-BF</strong> | Institut Supérieur de Génie Electrique du Burkina Faso
            </div>
          </div>
        )}

        {!loading && !planning && classeId && (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <p style={{ color: "#888" }}>Aucun emploi du temps trouvé pour cette classe.</p>
            <button onClick={() => navigate("/emploi-temps/nouveau")} style={{ background: "#1a5c1a", color: "#fff", border: "none", borderRadius: "4px", padding: "12px 24px", cursor: "pointer", fontFamily: "Georgia, serif", fontSize: "0.8rem", letterSpacing: "2px", marginTop: "12px" }}>
              + CRÉER UN EMPLOI DU TEMPS
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
