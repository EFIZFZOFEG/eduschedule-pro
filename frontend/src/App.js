import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import "bootstrap/dist/css/bootstrap.min.css";

import LoginPage            from "./pages/LoginPage";
import DashboardAdmin       from "./pages/DashboardAdmin";
import DashboardEnseignant  from "./pages/DashboardEnseignant";
import DashboardDelegue     from "./pages/DashboardDelegue";
import EmploiTempsPage      from "./pages/EmploiTempsPage";
import NouvelEmploiTemps    from "./pages/NouvelEmploiTemps";
import CahierTextePage      from "./pages/CahierTextePage";
import NouveauCahier        from "./pages/NouveauCahier";
import VacationPage         from "./pages/VacationPage";
import GenererVacation      from "./pages/GenererVacation";
import PointagePage         from "./pages/PointagePage";
import QRCodePage           from "./pages/QRCodePage";           // NOUVEAU
import GestionEnseignants   from "./pages/GestionEnseignants";
import GestionClasses       from "./pages/GestionClasses";

function PrivateRoute({ children, roles }) {
  const { utilisateur } = useAuth();
  if (!utilisateur) return <Navigate to="/" />;
  if (roles && !roles.includes(utilisateur.role)) return <Navigate to="/" />;
  return children;
}

function RedirectDashboard() {
  const { utilisateur } = useAuth();
  if (!utilisateur) return <Navigate to="/" />;
  const routes = { 
    administrateur: "/dashboard/admin", 
    enseignant: "/dashboard/enseignant", 
    delegue: "/dashboard/delegue", 
    surveillant: "/dashboard/surveillant", 
    comptable: "/dashboard/comptable" 
  };
  return <Navigate to={routes[utilisateur.role] || "/"} />;
}

function AppRoutes() {
  const { utilisateur } = useAuth();
  return (
    <Routes>
      <Route path="/" element={utilisateur ? <RedirectDashboard /> : <LoginPage />} />

      <Route path="/dashboard/admin"        element={<PrivateRoute roles={["administrateur"]}><DashboardAdmin /></PrivateRoute>} />
      <Route path="/dashboard/enseignant"   element={<PrivateRoute roles={["enseignant"]}><DashboardEnseignant /></PrivateRoute>} />
      <Route path="/dashboard/delegue"      element={<PrivateRoute roles={["delegue"]}><DashboardDelegue /></PrivateRoute>} />
      <Route path="/dashboard/surveillant"  element={<PrivateRoute roles={["surveillant"]}><DashboardAdmin /></PrivateRoute>} />
      <Route path="/dashboard/comptable"    element={<PrivateRoute roles={["comptable"]}><DashboardAdmin /></PrivateRoute>} />

      <Route path="/emploi-temps"         element={<PrivateRoute><EmploiTempsPage /></PrivateRoute>} />
      <Route path="/emploi-temps/nouveau" element={<PrivateRoute roles={["administrateur"]}><NouvelEmploiTemps /></PrivateRoute>} />

      <Route path="/cahiers"         element={<PrivateRoute><CahierTextePage /></PrivateRoute>} />
      <Route path="/cahiers/nouveau" element={<PrivateRoute roles={["delegue"]}><NouveauCahier /></PrivateRoute>} />

      <Route path="/vacations"          element={<PrivateRoute><VacationPage /></PrivateRoute>} />
      <Route path="/vacations/generer"  element={<PrivateRoute roles={["administrateur","comptable"]}><GenererVacation /></PrivateRoute>} />

      <Route path="/pointages"    element={<PrivateRoute roles={["enseignant"]}><PointagePage /></PrivateRoute>} />

      {/* === NOUVELLE ROUTE QR-CODES === */}
      <Route path="/qr-codes"     element={<PrivateRoute roles={["administrateur"]}><QRCodePage /></PrivateRoute>} />

      <Route path="/enseignants"         element={<PrivateRoute roles={["administrateur"]}><GestionEnseignants /></PrivateRoute>} />
      <Route path="/enseignants/nouveau" element={<PrivateRoute roles={["administrateur"]}><GestionEnseignants /></PrivateRoute>} />
      <Route path="/classes"             element={<PrivateRoute roles={["administrateur"]}><GestionClasses /></PrivateRoute>} />
      <Route path="/classes/nouveau"     element={<PrivateRoute roles={["administrateur"]}><GestionClasses /></PrivateRoute>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
