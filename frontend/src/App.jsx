import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';

// Import des composants Admin / Gestionnaire
import Login from './components/Login.jsx';
import StatistiquesGlobales from './components/StatistiquesGlobales.jsx';
import GestionComptesUtilisateurs from './components/GestionComptesUtilisateurs.jsx';
import StockSang from './components/StockSang.jsx';
import AuditSecurite from './components/AuditSecurite.jsx';
import MonProfil from './components/MonProfil.jsx';
import ValidationDemandes from './components/ValidationDemandes.jsx';

// Import des composants Médecin
import ListePatients from './components/ListePatients.jsx';
import DemandeTransfusion from './components/DemandeTransfusion.jsx';

// Import du Menu
import MenuNavigation from './components/MenuNavigation.jsx';

// Structure avec le menu à gauche
const LayoutAvecMenu = ({ children }) => {
  return (
    <Box sx={{ display: 'flex' }}>
      <MenuNavigation />
      <Box component="main" sx={{
          flexGrow: 1,
          p: 3,
          backgroundColor: '#f5f6fa',
          minHeight: '100vh',
          width: 'calc(100% - 260px)',
          overflowX: 'hidden'
      }}>
        {children}
      </Box>
    </Box>
  );
};

// LE VIGILE : Protège les URLs directement
const RouteProtegee = ({ children, rolesAutorises }) => {
  const utilisateur = JSON.parse(localStorage.getItem('utilisateur'));

  // 1. Si pas connecté -> Retour au Login
  if (!utilisateur) {
    return <Navigate to="/login" replace />;
  }

  // 2. Si le rôle n'est pas dans la liste autorisée -> Expulsé vers sa page d'accueil par défaut
  if (rolesAutorises && !rolesAutorises.includes(utilisateur.role)) {
    // Redirection intelligente selon le rôle si accès refusé
    if (utilisateur.role === 'MEDECIN') return <Navigate to="/patients" replace />;
    if (utilisateur.role === 'GESTIONNAIRE') return <Navigate to="/validation-demandes" replace />;
    return <Navigate to="/tableau-de-bord" replace />;
  }

  // 3. Tout est OK, on affiche la page
  return children;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />

                {/* ESPACE ADMIN */}
                <Route path="/tableau-de-bord" element={
                    <RouteProtegee rolesAutorises={['ADMIN', 'SUPER_ADMIN']}>
                        <LayoutAvecMenu><StatistiquesGlobales /></LayoutAvecMenu>
                    </RouteProtegee>
                } />

                {/* NOUVELLE ROUTE : URGENCES & VALIDATIONS */}
                <Route path="/validation-demandes" element={
                    <RouteProtegee rolesAutorises={['GESTIONNAIRE', 'ADMIN', 'SUPER_ADMIN']}>
                        <LayoutAvecMenu><ValidationDemandes /></LayoutAvecMenu>
                    </RouteProtegee>
                } />

                <Route path="/gestion-utilisateurs" element={
                    <RouteProtegee rolesAutorises={['ADMIN', 'SUPER_ADMIN']}>
                        <LayoutAvecMenu><GestionComptesUtilisateurs /></LayoutAvecMenu>
                    </RouteProtegee>
                } />

                <Route path="/stock-sang" element={
                    <RouteProtegee rolesAutorises={['ADMIN', 'SUPER_ADMIN', 'GESTIONNAIRE']}>
                        <LayoutAvecMenu><StockSang /></LayoutAvecMenu>
                    </RouteProtegee>
                } />

                {/* CORRECTION SÉCURITÉ : Seulement le SUPER_ADMIN peut voir l'audit */}
                <Route path="/audit-securite" element={
                    <RouteProtegee rolesAutorises={['SUPER_ADMIN']}>
                        <LayoutAvecMenu><AuditSecurite /></LayoutAvecMenu>
                    </RouteProtegee>
                } />

                {/* ESPACE MÉDECIN */}
                <Route path="/patients" element={
                    <RouteProtegee rolesAutorises={['MEDECIN']}>
                        <LayoutAvecMenu><ListePatients /></LayoutAvecMenu>
                    </RouteProtegee>
                } />

                {/* ESPACE STRICTEMENT MÉDECIN */}
                <Route path="/demandes-transfusion" element={
                    <RouteProtegee rolesAutorises={['MEDECIN']}>
                        <LayoutAvecMenu><DemandeTransfusion /></LayoutAvecMenu>
                    </RouteProtegee>
                } />

                {/* PROFIL (Tout le monde connecté y a accès) */}
                <Route path="/mon-profil" element={
                    <RouteProtegee rolesAutorises={['MEDECIN', 'GESTIONNAIRE', 'ADMIN', 'SUPER_ADMIN']}>
                        <LayoutAvecMenu><MonProfil /></LayoutAvecMenu>
                    </RouteProtegee>
                } />

                {/* Si on tape n'importe quoi, on redirige vers Login */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;