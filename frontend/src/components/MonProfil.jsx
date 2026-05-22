import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, TextField, Button, Grid, Avatar, Alert, Switch, FormControlLabel } from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

const MonProfil = () => {
  const [utilisateur, setUtilisateur] = useState(null);
  const [telephone, setTelephone] = useState('');

  // 💡 Nouveaux états pour la sécurité du mot de passe
  const [changerMdp, setChangerMdp] = useState(false);
  const [ancienPassword, setAncienPassword] = useState('');
  const [nouveauPassword, setNouveauPassword] = useState('');

  const [message, setMessage] = useState({ type: '', texte: '' });

  useEffect(() => {
    const sessionActive = localStorage.getItem('utilisateur');
    if (sessionActive) {
      const user = JSON.parse(sessionActive);
      setUtilisateur(user);
      setTelephone(user.telephone || '');
    }
  }, []);

  const handleSauvegarder = async (e) => {
    e.preventDefault();
    setMessage({ type: '', texte: '' }); // Reset du message

    try {
      const payload = {
        telephone: telephone,
        changerPassword: changerMdp ? "true" : "false",
        ancienPassword: ancienPassword,
        nouveauPassword: nouveauPassword
      };

      const response = await fetch(`http://localhost:8080/api/utilisateurs/profil/${utilisateur.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const userMisAJour = await response.json();
        localStorage.setItem('utilisateur', JSON.stringify(userMisAJour));
        setMessage({ type: 'success', texte: 'Profil mis à jour avec succès !' });

        // On nettoie les champs de mot de passe par sécurité
        setAncienPassword('');
        setNouveauPassword('');
        setChangerMdp(false);
      } else {
        // Si Spring Boot refuse (ex: mauvais ancien mot de passe)
        const errorText = await response.text();
        setMessage({ type: 'error', texte: errorText });
      }
    } catch (error) {
      console.error('Erreur:', error);
      setMessage({ type: 'error', texte: 'Erreur de connexion au serveur.' });
    }
  };

  if (!utilisateur) return null;

  return (
    <Box sx={{ maxWidth: 800, margin: 'auto', mt: 5, mb: 5 }}>
      <Paper elevation={4} sx={{ p: 4, borderRadius: '15px' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2 }}>
          <Avatar sx={{ bgcolor: '#3498db', width: 64, height: 64 }}>
            <AccountCircleIcon fontSize="large" />
          </Avatar>
          <Box>
            <Typography variant="h4" color="#2c3e50" fontWeight="bold">Mon Profil</Typography>
            <Typography variant="subtitle1" color="text.secondary">Gérez vos informations personnelles</Typography>
          </Box>
        </Box>

        {message.texte && (
          <Alert severity={message.type} sx={{ mb: 3 }}>
            {message.texte}
          </Alert>
        )}

        <form onSubmit={handleSauvegarder}>
          <Typography variant="h6" color="#34495e" sx={{ mb: 2, borderBottom: '2px solid #ecf0f1', pb: 1 }}>
            Informations Professionnelles (Non modifiables)
          </Typography>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Nom Complet" value={utilisateur.nom || ''} disabled variant="filled" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Rôle" value={utilisateur.role || ''} disabled variant="filled" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Hôpital" value={utilisateur.hopital || ''} disabled variant="filled" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Service" value={utilisateur.service || ''} disabled variant="filled" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Email professionnel" value={utilisateur.email || ''} disabled variant="filled" />
            </Grid>
          </Grid>

          <Typography variant="h6" color="#34495e" sx={{ mb: 2, borderBottom: '2px solid #ecf0f1', pb: 1 }}>
            Paramètres Personnels (Modifiables)
          </Typography>

          <Grid container spacing={3} sx={{ mb: 2 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Téléphone d'urgence"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                placeholder="Ex: 06 12 34 56 78"
              />
            </Grid>
          </Grid>

          {/* 💡 LE BOUTON POUR ACTIVER LE CHANGEMENT DE MOT DE PASSE */}
          <Box sx={{ mt: 2, mb: 2, p: 2, bgcolor: '#f8f9fa', borderRadius: '8px', border: '1px solid #e0e0e0' }}>
            <FormControlLabel
              control={
                <Switch
                  checked={changerMdp}
                  onChange={(e) => setChangerMdp(e.target.checked)}
                  color="primary"
                />
              }
              label={<Typography fontWeight="bold" color="#2c3e50">Je souhaite modifier mon mot de passe</Typography>}
            />

            {/* Ces champs n'apparaissent que si le bouton est activé */}
                        {changerMdp && (
                          <Grid container spacing={3} sx={{ mt: 1 }}>
                            <Grid item xs={12} sm={6}>
                              <TextField
                                fullWidth
                                label="Ancien mot de passe"
                                type="password"
                                required={changerMdp}
                                value={ancienPassword}
                                onChange={(e) => setAncienPassword(e.target.value)}
                                autoComplete="off" // EMPÊCHE LES SUGGESTIONS
                              />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <TextField
                                fullWidth
                                label="Nouveau mot de passe"
                                type="password"
                                required={changerMdp}
                                value={nouveauPassword}
                                onChange={(e) => setNouveauPassword(e.target.value)}
                                autoComplete="new-password" // EMPÊCHE LES SUGGESTIONS
                              />
                            </Grid>
                          </Grid>
                        )}
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              sx={{ fontWeight: 'bold', px: 4, py: 1.5, borderRadius: '8px' }}
            >
              💾 Enregistrer les modifications
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default MonProfil;