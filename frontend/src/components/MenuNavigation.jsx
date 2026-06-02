import React from 'react';
import { Box, Drawer, List, ListItem, ListItemIcon, ListItemText, Typography, Divider, Avatar, ListItemButton } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';

// Import des icônes
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import SecurityIcon from '@mui/icons-material/Security';
import LogoutIcon from '@mui/icons-material/Logout';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import VaccinesIcon from '@mui/icons-material/Vaccines';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';

const largeurMenu = 260;

function MenuNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const utilisateur = JSON.parse(localStorage.getItem('utilisateur')) || { nom: 'Utilisateur', role: 'MEDECIN' };

  // LA VRAIE LOGIQUE MÉTIER
  const toutesLesPages = [
    {
      text: 'Tableau de bord',
      icon: <DashboardIcon />,
      path: '/tableau-de-bord',
      rolesAutorises: ['ADMIN', 'SUPER_ADMIN']
    },
    {
      text: 'Urgences & Validations',
      icon: <PriorityHighIcon />,
      path: '/validation-demandes',
      rolesAutorises: ['GESTIONNAIRE', 'ADMIN', 'SUPER_ADMIN']
    },
    {
      text: 'Gestion du Personnel',
      icon: <PeopleIcon />,
      path: '/gestion-utilisateurs',
      rolesAutorises: ['ADMIN', 'SUPER_ADMIN']
    },
    {
      text: 'Stock de Sang',
      icon: <BloodtypeIcon />,
      path: '/stock-sang',
      rolesAutorises: ['ADMIN', 'SUPER_ADMIN', 'GESTIONNAIRE']
    },
    {
      text: 'Audit & Sécurité',
      icon: <SecurityIcon />,
      path: '/audit-securite',
      rolesAutorises: ['SUPER_ADMIN']
    },
    {
      text: 'Mes Patients',
      icon: <PersonAddIcon />,
      path: '/patients',
      rolesAutorises: ['MEDECIN']
    },
    {
      text: 'Demandes de Sang',
      icon: <VaccinesIcon />,
      path: '/demandes-transfusion',
      rolesAutorises: ['MEDECIN']
    }
  ];

  const menuItemsAffiches = toutesLesPages.filter(page => page.rolesAutorises.includes(utilisateur.role));

  const handleDeconnexion = () => {
    localStorage.removeItem('utilisateur');
    navigate('/login');
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: largeurMenu,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: largeurMenu,
          boxSizing: 'border-box',
          backgroundColor: '#1e2b3c', // 🎨 Un bleu nuit un peu plus doux
          color: 'white',
          display: 'flex',
          flexDirection: 'column',
          borderRight: 'none', // Enlève la bordure dure
          boxShadow: '4px 0 15px rgba(0,0,0,0.05)' // ☁️ Ajoute une légère ombre portée
        },
      }}
    >
      <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', backgroundColor: '#151f2b' }}>
        <Avatar sx={{ bgcolor: '#e74c3c', width: 65, height: 65, mb: 2, boxShadow: '0 4px 10px rgba(231, 76, 60, 0.4)' }}>
          <AdminPanelSettingsIcon fontSize="large" />
        </Avatar>
        <Typography variant="h6" fontWeight="800" align="center" letterSpacing={0.5}>
          {utilisateur.nom}
        </Typography>
        <Typography variant="caption" sx={{ fontWeight: 'bold', backgroundColor: 'rgba(255,255,255,0.1)', px: 2, py: 0.5, borderRadius: 5, mt: 1, letterSpacing: 1 }}>
          {utilisateur.role}
        </Typography>
      </Box>

      <List sx={{ flexGrow: 1, pt: 3, px: 2 }}>
        {menuItemsAffiches.map((item) => {
          const isSelected = location.pathname === item.path;
          return (
             <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
               <ListItemButton
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: '12px', // 🔵 Arrondis parfaits
                  backgroundColor: isSelected ? 'rgba(52, 152, 219, 0.15)' : 'transparent', // Fond très subtil si actif
                  borderLeft: isSelected ? '4px solid #3498db' : '4px solid transparent', // 🎨 Ligne de sélection élégante à gauche
                  '&:hover': {
                    backgroundColor: isSelected ? 'rgba(52, 152, 219, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                  },
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                <ListItemIcon sx={{ color: isSelected ? '#3498db' : '#aab7c4', minWidth: '45px' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={<Typography fontWeight={isSelected ? "bold" : "500"} color={isSelected ? "white" : "#aab7c4"}>{item.text}</Typography>}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ backgroundColor: 'rgba(255,255,255,0.05)', mx: 2 }} />

      <List sx={{ pb: 3, px: 2 }}>
        <ListItem disablePadding sx={{ mb: 1 }}>
          <ListItemButton
            onClick={() => navigate('/mon-profil')}
            sx={{
              borderRadius: '12px',
              backgroundColor: location.pathname === '/mon-profil' ? 'rgba(52, 152, 219, 0.15)' : 'transparent',
              borderLeft: location.pathname === '/mon-profil' ? '4px solid #3498db' : '4px solid transparent',
              '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.05)' },
              transition: '0.2s'
            }}
          >
            <ListItemIcon sx={{ color: location.pathname === '/mon-profil' ? '#3498db' : '#aab7c4', minWidth: '45px' }}>
              <AccountCircleIcon />
            </ListItemIcon>
            <ListItemText primary={<Typography fontWeight={location.pathname === '/mon-profil' ? "bold" : "500"} color={location.pathname === '/mon-profil' ? "white" : "#aab7c4"}>Mon Profil</Typography>} />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton
            onClick={handleDeconnexion}
            sx={{
              borderRadius: '12px',
              borderLeft: '4px solid transparent',
              '&:hover': { backgroundColor: 'rgba(231, 76, 60, 0.1)', '& .MuiListItemIcon-root, & .MuiTypography-root': { color: '#e74c3c' } },
              transition: '0.2s'
            }}
          >
            <ListItemIcon sx={{ color: '#aab7c4', minWidth: '45px', transition: '0.2s' }}>
              <LogoutIcon />
            </ListItemIcon>
            <ListItemText primary={<Typography fontWeight="500" color="#aab7c4" sx={{ transition: '0.2s' }}>Se déconnecter</Typography>} />
          </ListItemButton>
        </ListItem>
      </List>
    </Drawer>
  );
}

export default MenuNavigation;