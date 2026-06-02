import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, FormControl, InputLabel, Select, Autocomplete, Snackbar, Alert, Avatar, Stack
} from '@mui/material';

import PersonAddIcon from '@mui/icons-material/PersonAdd';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';

function GestionComptesUtilisateurs() {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  // RÉCUPÉRATION DU COMPTE CONNECTÉ POUR LES DROITS
  const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateur')) || {};

  const [nouveauCompte, setNouveauCompte] = useState({
    nom: '',
    email: '',
    password: '',
    role: 'MEDECIN',
    hopital: '',
    service: ''
  });

  const listeHopitaux = [
    "CHU Hassan II - Fès",
    "Hôpital Omar Drissi",
    "Hôpital Ibn Al Khatib",
    "Centre Régional de Transfusion (CTS)"
  ];

  const listeServices = [
    "Urgences",
    "Réanimation",
    "Chirurgie",
    "Maternité",
    "Laboratoire (Pour les Gestionnaires)"
  ];

  const chargerUtilisateurs = () => {
    fetch('http://localhost:8080/api/utilisateurs')
      .then(response => {
        if (!response.ok) throw new Error("Erreur de récupération");
        return response.json();
      })
      .then(data => setUtilisateurs(data))
      .catch(error => console.error("Erreur API :", error));
  };

  useEffect(() => {
    chargerUtilisateurs();
  }, []);

  const handleOpen = () => setOpenModal(true);

  const handleClose = () => {
    setOpenModal(false);
    setNouveauCompte({ nom: '', email: '', password: '', role: 'MEDECIN', hopital: '', service: '' });
  };

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setToast({ ...toast, open: false });
  };

  const handleAjouterUtilisateur = (e) => {
    e.preventDefault();

    fetch('http://localhost:8080/api/utilisateurs/ajouter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(nouveauCompte)
    })
    .then(async response => {
      if (response.ok) {
        setToast({ open: true, message: 'Nouveau collaborateur enregistré avec succès.', severity: 'success' });
        chargerUtilisateurs();
        handleClose();
      } else {
        const errorText = await response.text();
        setToast({ open: true, message: `Échec : ${errorText || "Email déjà utilisé"}`, severity: 'error' });
      }
    })
    .catch(error => {
      console.error("Erreur API :", error);
      setToast({ open: true, message: "Impossible de contacter le serveur.", severity: 'error' });
    });
  };

  const handleToggleArchive = (id) => {
    if (window.confirm("Modifier le niveau d'accès sécurisé de ce compte ?")) {
      fetch(`http://localhost:8080/api/utilisateurs/${id}/toggle-archive`, {
        method: 'PUT'
      })
      .then(response => {
        if (response.ok) {
          setToast({ open: true, message: 'Statut du compte mis à jour.', severity: 'success' });
          chargerUtilisateurs();
        } else {
          setToast({ open: true, message: "Erreur lors de la modification des accès.", severity: 'error' });
        }
      })
      .catch(error => console.error("Erreur API :", error));
    }
  };

  return (
    <Box sx={{ mt: 2, mb: 5 }}>

      {/* En-tête avec description */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar sx={{ bgcolor: '#f3e8ff', color: '#9333ea', width: 48, height: 48, mr: 2 }}>
            <AdminPanelSettingsIcon fontSize="medium" />
          </Avatar>
          <Box>
            <Typography variant="h5" color="#111827" fontWeight="800">
              Gestion du Personnel et Accès
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Contrôle des identités et des autorisations réseau.
            </Typography>
          </Box>
        </Box>

        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={handleOpen}
          sx={{ bgcolor: '#9333ea', '&:hover': { bgcolor: '#7e22ce' }, fontWeight: 'bold', borderRadius: 2 }}
        >
          Nouveau Collaborateur
        </Button>
      </Box>

      {/* Tableau principal */}
      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table sx={{ minWidth: 800 }}>
          <TableHead sx={{ backgroundColor: '#f9fafb' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Collaborateur</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Affectation Locale</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Rôle d'Accès</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Statut Système</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Habilitation</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {utilisateurs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 5, color: 'text.secondary', fontStyle: 'italic' }}>
                  Aucun compte détecté dans le système.
                </TableCell>
              </TableRow>
            ) : (
              utilisateurs.map((user) => {
                const estArchive = user.archived === true || user.isArchived === true;

                return (
                  <TableRow key={user.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ bgcolor: '#eff6ff', color: '#2563eb', width: 36, height: 36, fontWeight: 'bold', fontSize: '0.9rem' }}>
                          {user.nom ? user.nom.charAt(0) : '?'}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="bold" color="#111827">{user.nom}</Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                            <EmailOutlinedIcon sx={{ fontSize: 12, mr: 0.5 }} /> {user.email}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" fontWeight="bold" color="#374151">{user.hopital || 'Général'}</Typography>
                      <Typography variant="caption" color="text.secondary">{user.service || 'Service non spécifié'}</Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={user.role}
                        size="small"
                        sx={{
                          backgroundColor: user.role === 'MEDECIN' ? '#eff6ff' : user.role === 'GESTIONNAIRE' ? '#d1fae5' : user.role === 'ADMIN' ? '#f3e8ff' : '#ffedd5',
                          color: user.role === 'MEDECIN' ? '#2563eb' : user.role === 'GESTIONNAIRE' ? '#059669' : user.role === 'ADMIN' ? '#9333ea' : '#c2410c',
                          fontWeight: 'bold',
                          borderRadius: 1.5,
                          border: `1px solid ${user.role === 'MEDECIN' ? '#bfdbfe' : user.role === 'GESTIONNAIRE' ? '#a7f3d0' : user.role === 'ADMIN' ? '#e9d5ff' : '#fed7aa'}`
                        }}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Chip
                        label={estArchive ? "Bloqué" : "Actif"}
                        size="small"
                        sx={{
                          bgcolor: estArchive ? '#fee2e2' : '#dcfce7',
                          color: estArchive ? '#dc2626' : '#16a34a',
                          fontWeight: 'bold'
                        }}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <IconButton
                        sx={{
                          color: estArchive ? '#16a34a' : '#ef4444',
                          bgcolor: estArchive ? '#dcfce7' : '#fee2e2',
                          '&:hover': { bgcolor: estArchive ? '#bbf7d0' : '#fecaca' }
                        }}
                        size="small"
                        title={estArchive ? "Réactiver l'accès" : "Bloquer l'accès"}
                        onClick={() => handleToggleArchive(user.id)}
                        disabled={utilisateurConnecte.role !== 'SUPER_ADMIN' && user.role === 'SUPER_ADMIN'}
                      >
                        {estArchive ? <CheckCircleIcon fontSize="small" /> : <BlockIcon fontSize="small" />}
                      </IconButton>
                    </TableCell>

                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Modale d'ajout */}
      <Dialog open={openModal} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: '800', color: '#111827', display: 'flex', alignItems: 'center', pb: 2 }}>
          <PersonAddIcon sx={{ mr: 1.5, color: '#9333ea' }} />
          Création d'un accès
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
            Les identifiants créés ici permettront au collaborateur d'accéder au réseau BloodLink.
          </Alert>
          <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField label="Nom Complet (ex: Dr. Amrani)" fullWidth variant="outlined" value={nouveauCompte.nom} onChange={(e) => setNouveauCompte({ ...nouveauCompte, nom: e.target.value })} />
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField label="Email Professionnel" type="email" fullWidth variant="outlined" value={nouveauCompte.email} onChange={(e) => setNouveauCompte({ ...nouveauCompte, email: e.target.value })} />
              <TextField label="Mot de passe provisoire" type="password" fullWidth variant="outlined" value={nouveauCompte.password} onChange={(e) => setNouveauCompte({ ...nouveauCompte, password: e.target.value })} />
            </Stack>

            <Autocomplete
              freeSolo
              options={listeHopitaux}
              value={nouveauCompte.hopital}
              onInputChange={(event, newInputValue) => setNouveauCompte({ ...nouveauCompte, hopital: newInputValue })}
              renderInput={(params) => <TextField {...params} label="Hôpital / Établissement" variant="outlined" fullWidth />}
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Autocomplete
                freeSolo
                options={listeServices}
                value={nouveauCompte.service}
                fullWidth
                onInputChange={(event, newInputValue) => setNouveauCompte({ ...nouveauCompte, service: newInputValue })}
                renderInput={(params) => <TextField {...params} label="Service Spécialisé" variant="outlined" />}
              />

              <FormControl fullWidth variant="outlined">
                <InputLabel>Rôle d'Accès</InputLabel>
                <Select
                  value={nouveauCompte.role}
                  label="Rôle d'Accès"
                  onChange={(e) => setNouveauCompte({ ...nouveauCompte, role: e.target.value })}
                  sx={{ fontWeight: 'bold' }}
                >
                  <MenuItem value="MEDECIN">Médecin (Prescription)</MenuItem>
                  <MenuItem value="GESTIONNAIRE">Gestionnaire CTS (Stock & Validation)</MenuItem>
                  {utilisateurConnecte.role === 'SUPER_ADMIN' && [
                    <MenuItem key="admin" value="ADMIN">Admin Réseau</MenuItem>,
                    <MenuItem key="super_admin" value="SUPER_ADMIN">Super Administrateur</MenuItem>
                  ]}
                </Select>
              </FormControl>
            </Stack>

          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, bgcolor: '#f9fafb' }}>
          <Button onClick={handleClose} color="inherit" sx={{ fontWeight: 'bold' }}>Annuler</Button>
          <Button
            onClick={handleAjouterUtilisateur}
            variant="contained"
            sx={{ bgcolor: '#9333ea', '&:hover': { bgcolor: '#7e22ce' }, fontWeight: 'bold', px: 3 }}
            disabled={!nouveauCompte.nom || !nouveauCompte.email || !nouveauCompte.password}
          >
            Générer les accès
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={handleCloseToast} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%', fontWeight: 'bold', borderRadius: 2 }}>
          {toast.message}
        </Alert>
      </Snackbar>

    </Box>
  );
}

export default GestionComptesUtilisateurs;