import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Box, ThemeProvider, createTheme, CssBaseline } from '@mui/material';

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

// 🎨 LE NOUVEAU THÈME "MODERNE / FLAT DESIGN"
const themeModerne = createTheme({
  palette: {
    background: {
      default: '#f9fafb', // Gris très très clair, façon web moderne
    },
    primary: {
      main: '#2563eb', // Un bleu franc et plat, très lisible
    },
    secondary: {
      main: '#10b981', // Vert émeraude moderne pour les validations
    },
    error: {
      main: '#ef4444', // Rouge d'erreur moderne
    },
    text: {
      primary: '#111827', // Presque noir, pour un contraste maximal
      secondary: '#6b7280',
    }
  },
  shape: {
    borderRadius: 8, // Arrondi très léger, ni trop carré, ni trop rond
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: '600',
    }
  },
  components: {
    // 1. Force les cartes à être plates avec une fine bordure au lieu d'une ombre
    MuiPaper: {
      defaultProps: {
        variant: 'outlined',
      },
      styleOverrides: {
        root: {
          borderColor: '#e5e7eb', // Bordure gris clair
          boxShadow: 'none', // Zéro ombre
        }
      }
    },
    // 2. Enlève l'effet 3D de tous les boutons
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      }
    }
  }
});

// Structure avec le menu à gauche
const LayoutAvecMenu = ({ children }) => {
  return (
    <Box sx={{ display: 'flex' }}>
      <MenuNavigation />
      <Box component="main" sx={{
          flexGrow: 1,
          p: 3,
          backgroundColor: '#f9fafb', // 💡 Aligné avec la nouvelle couleur du thème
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
    if (utilisateur.role === 'MEDECIN') return <Navigate to="/patients" replace />;
    if (utilisateur.role === 'GESTIONNAIRE') return <Navigate to="/validation-demandes" replace />;
    return <Navigate to="/tableau-de-bord" replace />;
  }

  // 3. Tout est OK, on affiche la page
  return children;
};

function App() {
    return (
        // 💡 Application du thème moderne
        <ThemeProvider theme={themeModerne}>
            <CssBaseline />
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

                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </BrowserRouter>
        </ThemeProvider>
    );
}

export default App;