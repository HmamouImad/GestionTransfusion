import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, FormControl, InputLabel, Select, Autocomplete
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

function GestionComptesUtilisateurs() {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [openModal, setOpenModal] = useState(false);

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

  const handleAjouterUtilisateur = (e) => {
    e.preventDefault();

    fetch('http://localhost:8080/api/utilisateurs/ajouter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(nouveauCompte)
    })
    .then(response => {
      if (response.ok) {
        alert("✅ Nouveau compte créé et enregistré dans la base de données avec succès !");
        chargerUtilisateurs();
        handleClose();
      } else {
        alert("❌ Une erreur est survenue (cet email est peut-être déjà utilisé).");
      }
    })
    .catch(error => {
      console.error("Erreur API Spring Boot :", error);
      alert("❌ Impossible de contacter le serveur.");
    });
  };

  const handleToggleArchive = (id) => {
    if (window.confirm("Voulez-vous vraiment modifier l'accès de cet utilisateur ?")) {
      fetch(`http://localhost:8080/api/utilisateurs/${id}/toggle-archive`, {
        method: 'PUT'
      })
      .then(response => {
        if (response.ok) {
          // 💡 AJOUT : Un retour visuel pour l'Admin !
          alert("✅ Le statut du compte a été mis à jour avec succès !");
          chargerUtilisateurs();
        } else {
          alert("❌ Erreur lors de la modification du statut.");
        }
      })
      .catch(error => console.error("Erreur API :", error));
    }
  };

  return (
    <Box sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" color="#2c3e50" fontWeight="bold">
          👥 Gestion du Personnel Hospitalier
        </Typography>

        <Button
          variant="contained"
          color="primary"
          startIcon={<PersonAddIcon />}
          onClick={handleOpen}
          sx={{ backgroundColor: '#2980b9', '&:hover': { backgroundColor: '#1c5980' } }}
        >
          Nouveau Compte
        </Button>
      </Box>

      <TableContainer component={Paper} elevation={3}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead sx={{ backgroundColor: '#ecf0f1' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Nom Complet</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Email Professionnel</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Hôpital & Service</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Rôle d'Accès</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Statut</TableCell>
              <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Actions (Sécurité)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {utilisateurs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                  Aucun utilisateur dans la base de données.
                </TableCell>
              </TableRow>
            ) : (
              utilisateurs.map((user) => {
                // 💡 CORRECTION DU BUG JSON : On gère les deux écritures possibles
                const estArchive = user.archived === true || user.isArchived === true;

                return (
                  <TableRow key={user.id} hover>
                    <TableCell>{user.nom}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">{user.hopital || 'Non assigné'}</Typography>
                      <Typography variant="caption" color="textSecondary">{user.service || '-'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.role}
                        size="small"
                        sx={{
                          backgroundColor: user.role === 'MEDECIN' ? '#e3f2fd' : user.role === 'GESTIONNAIRE' ? '#e8f5e9' : user.role === 'ADMIN' ? '#f3e5f5' : '#fff3e0',
                          color: user.role === 'MEDECIN' ? '#1976d2' : user.role === 'GESTIONNAIRE' ? '#2e7d32' : user.role === 'ADMIN' ? '#9c27b0' : '#ed6c02',
                          fontWeight: 'bold'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      {/* 💡 Utilisation de la nouvelle variable corrigée */}
                      {estArchive ? (
                        <Chip label="Bloqué" color="error" size="small" />
                      ) : (
                        <Chip label="Actif" color="success" size="small" />
                      )}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'center' }}>
                      <IconButton
                        color={estArchive ? "success" : "error"}
                        title={estArchive ? "Réactiver l'accès" : "Bloquer l'accès"}
                        onClick={() => handleToggleArchive(user.id)}
                        disabled={utilisateurConnecte.role !== 'SUPER_ADMIN' && user.role === 'SUPER_ADMIN'}
                      >
                        {estArchive ? <CheckCircleIcon /> : <BlockIcon />}
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openModal} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold', color: '#2c3e50' }}>
          ➕ Ajouter un nouveau membre du personnel
        </DialogTitle>
        <DialogContent dividers>
          <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Nom Complet (ex: Dr. Amrani)"
              fullWidth
              value={nouveauCompte.nom}
              onChange={(e) => setNouveauCompte({ ...nouveauCompte, nom: e.target.value })}
            />
            <TextField
              label="Adresse Email Professionnelle"
              type="email"
              fullWidth
              value={nouveauCompte.email}
              onChange={(e) => setNouveauCompte({ ...nouveauCompte, email: e.target.value })}
            />
            <TextField
              label="Mot de passe provisoire"
              type="password"
              fullWidth
              value={nouveauCompte.password}
              onChange={(e) => setNouveauCompte({ ...nouveauCompte, password: e.target.value })}
            />

            <Autocomplete
              freeSolo
              options={listeHopitaux}
              value={nouveauCompte.hopital}
              onInputChange={(event, newInputValue) => {
                setNouveauCompte({ ...nouveauCompte, hopital: newInputValue });
              }}
              renderInput={(params) => <TextField {...params} label="Hôpital / Établissement" fullWidth />}
            />

            <Autocomplete
              freeSolo
              options={listeServices}
              value={nouveauCompte.service}
              onInputChange={(event, newInputValue) => {
                setNouveauCompte({ ...nouveauCompte, service: newInputValue });
              }}
              renderInput={(params) => <TextField {...params} label="Service Spécialisé" fullWidth />}
            />

            <FormControl fullWidth>
              <InputLabel>Rôle d'Accès</InputLabel>
              <Select
                value={nouveauCompte.role}
                label="Rôle d'Accès"
                onChange={(e) => setNouveauCompte({ ...nouveauCompte, role: e.target.value })}
              >
                <MenuItem value="MEDECIN">Médecin</MenuItem>
                <MenuItem value="GESTIONNAIRE">Gestionnaire CTS</MenuItem>
                {utilisateurConnecte.role === 'SUPER_ADMIN' && [
                  <MenuItem key="admin" value="ADMIN">Administrateur</MenuItem>,
                  <MenuItem key="super_admin" value="SUPER_ADMIN">Super Administrateur</MenuItem>
                ]}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} color="inherit">Annuler</Button>
          <Button
            onClick={handleAjouterUtilisateur}
            variant="contained"
            sx={{ backgroundColor: '#27ae60', '&:hover': { backgroundColor: '#2ecc71' } }}
            disabled={!nouveauCompte.nom || !nouveauCompte.email || !nouveauCompte.password}
          >
            Créer le compte
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default GestionComptesUtilisateurs;