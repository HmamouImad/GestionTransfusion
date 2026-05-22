import React from 'react';
import { Box, Drawer, List, ListItem, ListItemIcon, ListItemText, Typography, Divider, Avatar } from '@mui/material';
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
    // ESPACE DIRECTION & GESTION ---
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
      // 💡 CORRECTION : L'Admin est retiré, cet onglet est exclusif au SUPER_ADMIN
      rolesAutorises: ['SUPER_ADMIN']
    },

    // ESPACE MÉDICAL ---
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
          backgroundColor: '#2c3e50',
          color: 'white',
          display: 'flex',
          flexDirection: 'column'
        },
      }}
    >
      <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', backgroundColor: '#1a252f' }}>
        <Avatar sx={{ bgcolor: '#e74c3c', width: 60, height: 60, mb: 2, boxShadow: 3 }}>
          <AdminPanelSettingsIcon fontSize="large" />
        </Avatar>
        <Typography variant="h6" fontWeight="bold" align="center">
          {utilisateur.nom}
        </Typography>
        <Typography variant="body2" color="#bdc3c7" sx={{ fontWeight: 'bold' }}>
          {utilisateur.role}
        </Typography>
      </Box>

      <Divider sx={{ backgroundColor: '#34495e' }} />

      <List sx={{ flexGrow: 1, pt: 2 }}>
        {menuItemsAffiches.map((item) => {
          const isSelected = location.pathname === item.path;
          return (
             <ListItem
              button
              key={item.text}
              onClick={() => navigate(item.path)}
              sx={{
                mb: 1,
                mx: 1,
                borderRadius: '8px',
                backgroundColor: isSelected ? '#3498db' : 'transparent',
                '&:hover': {
                  backgroundColor: isSelected ? '#2980b9' : '#34495e',
                }
              }}
            >
              <ListItemIcon sx={{ color: 'white', minWidth: '40px' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={<Typography fontWeight={isSelected ? "bold" : "normal"}>{item.text}</Typography>} />
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ backgroundColor: '#34495e' }} />

      <List sx={{ pb: 2 }}>
        <ListItem
          button
          onClick={() => navigate('/mon-profil')}
          sx={{
            mb: 1,
            mx: 1,
            borderRadius: '8px',
            backgroundColor: location.pathname === '/mon-profil' ? '#3498db' : 'transparent',
            '&:hover': { backgroundColor: location.pathname === '/mon-profil' ? '#2980b9' : '#34495e' },
            transition: '0.3s'
          }}
        >
          <ListItemIcon sx={{ color: 'white', minWidth: '40px' }}>
            <AccountCircleIcon />
          </ListItemIcon>
          <ListItemText primary={<Typography fontWeight={location.pathname === '/mon-profil' ? "bold" : "normal"}>Mon Profil</Typography>} />
        </ListItem>

        <ListItem
          button
          onClick={handleDeconnexion}
          sx={{
            mx: 1,
            borderRadius: '8px',
            '&:hover': { backgroundColor: '#c0392b' },
            transition: '0.3s'
          }}
        >
          <ListItemIcon sx={{ color: 'white', minWidth: '40px' }}>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary={<Typography fontWeight="bold">Se déconnecter</Typography>} />
        </ListItem>
      </List>
    </Drawer>
  );
}

export default MenuNavigation;