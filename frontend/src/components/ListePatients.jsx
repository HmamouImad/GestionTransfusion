import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Grid, Card, CardContent, Avatar,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem,
  InputAdornment, Chip, Divider, Stack, FormControl, InputLabel, Select,
  OutlinedInput, IconButton, DialogContentText, Snackbar, Alert
} from '@mui/material';

// Icônes
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import AirlineSeatFlatIcon from '@mui/icons-material/AirlineSeatFlat';
import BadgeIcon from '@mui/icons-material/Badge';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import SearchIcon from '@mui/icons-material/Search';

function ListePatients() {
  const [patients, setPatients] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [patientASupprimer, setPatientASupprimer] = useState(null);
  const [erreurFormulaire, setErreurFormulaire] = useState(null);

  const [termeRecherche, setTermeRecherche] = useState('');

  // 💡 Remplacement des alert() par des notifications douces (Snackbar)
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateur')) || {};
  const aujourdhui = new Date().toISOString().split('T')[0];

  const [nouveauPatient, setNouveauPatient] = useState({
    cin: '', nom: '', prenom: '', dateNaissance: '', groupeSanguin: '', antecedents: ''
  });

  const chargerPatients = () => {
    fetch('http://localhost:8080/api/patients')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const mesPatients = data.filter(p => {
            if (!p.medecin) return true;
            const idMedecinDuPatient = typeof p.medecin === 'object' ? p.medecin.id : p.medecin;
            if (String(idMedecinDuPatient) === '0' || !idMedecinDuPatient) return true;
            return String(idMedecinDuPatient) === String(utilisateurConnecte.id);
          });
          setPatients(mesPatients);
        }
      })
      .catch(err => console.error("Erreur API Patients :", err));
  };

  useEffect(() => {
    chargerPatients();
  }, []);

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setToast({ ...toast, open: false });
  };

  const handleOpen = () => {
    setErreurFormulaire(null);
    setOpenModal(true);
  };

  const handleClose = () => {
    setOpenModal(false);
    setErreurFormulaire(null);
    setNouveauPatient({ cin: '', nom: '', prenom: '', dateNaissance: '', groupeSanguin: '', antecedents: '' });
  };

  const confirmerSuppression = (patient) => {
    setPatientASupprimer(patient);
    setOpenDeleteDialog(true);
  };

  const handleSupprimerPatient = async () => {
      if (!patientASupprimer) return;
      try {
        const res = await fetch(`http://localhost:8080/api/patients/${patientASupprimer.id}`, {
          method: 'DELETE',
        });
        if (res.ok) {
          setOpenDeleteDialog(false);
          setPatientASupprimer(null);
          setToast({ open: true, message: 'Dossier patient supprimé avec succès.', severity: 'success' });
          chargerPatients();
        } else {
          const errorText = await res.text();
          setToast({ open: true, message: `Échec : ${errorText}`, severity: 'error' });
        }
      } catch (err) {
        setToast({ open: true, message: 'Impossible de contacter le serveur.', severity: 'error' });
      }
    };

  const handleAjouterPatient = async (e) => {
    e.preventDefault();
    setErreurFormulaire(null);

    if (!nouveauPatient.cin || !nouveauPatient.nom || !nouveauPatient.prenom || !nouveauPatient.dateNaissance || !nouveauPatient.groupeSanguin) {
        setErreurFormulaire("Veuillez remplir tous les champs obligatoires marqués d'une étoile (*).");
        return;
    }

    if (!utilisateurConnecte || !utilisateurConnecte.id) {
        setErreurFormulaire("Erreur de session : Impossible d'identifier votre compte Médecin.");
        return;
    }

    const patientAEnvoyer = {
        ...nouveauPatient,
        medecin: { id: utilisateurConnecte.id }
    };

    try {
      const res = await fetch('http://localhost:8080/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patientAEnvoyer)
      });
      if (res.ok) {
        handleClose();
        setToast({ open: true, message: 'Nouveau patient ajouté au registre.', severity: 'success' });
        chargerPatients();
      } else {
        const errorText = await res.text();
        setErreurFormulaire(`Refusé par la base de données : ${errorText}`);
      }
    } catch (err) {
      setErreurFormulaire("Impossible de contacter le serveur Spring Boot.");
    }
  };

  const patientsFiltres = patients.filter((p) => {
    const recherche = termeRecherche.toLowerCase();
    const cin = p.cin ? p.cin.toLowerCase() : '';
    const nom = p.nom ? p.nom.toLowerCase() : '';
    const prenom = p.prenom ? p.prenom.toLowerCase() : '';
    return cin.includes(recherche) || nom.includes(recherche) || prenom.includes(recherche);
  });

  return (
    <Box sx={{ mt: 2, pb: 5 }}>

      {/* En-tête de la page */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h5" color="#111827" fontWeight="800" sx={{ display: 'flex', alignItems: 'center' }}>
            <AirlineSeatFlatIcon sx={{ color: '#2563eb', mr: 2, fontSize: 32 }} />
            Mes Dossiers Patients
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, ml: 6 }}>
            Gérez votre file active et les antécédents médicaux.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="primary"
          startIcon={<PersonAddIcon />}
          onClick={handleOpen}
          sx={{ borderRadius: 2, px: 3, py: 1 }}
        >
          Nouveau Patient
        </Button>
      </Box>

      {/* Barre de recherche */}
      <TextField
        fullWidth
        variant="outlined"
        placeholder="Rechercher par CIN, Nom ou Prénom..."
        value={termeRecherche}
        onChange={(e) => setTermeRecherche(e.target.value)}
        sx={{ mb: 4, backgroundColor: '#ffffff', borderRadius: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="action" />
            </InputAdornment>
          ),
        }}
      />

      {/* 💡 NOUVEAU : La Grille de Cartes (Grid) */}
      {patientsFiltres.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 5, textAlign: 'center', borderRadius: 3, backgroundColor: 'transparent', borderStyle: 'dashed' }}>
          <Typography variant="h6" color="text.secondary">
            {termeRecherche ? "Aucun dossier ne correspond à votre recherche." : "Aucun patient enregistré dans votre service."}
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {patientsFiltres.map((p) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={p.id}>
              <Card
                variant="outlined"
                sx={{
                  borderRadius: 3,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: '0.2s',
                  '&:hover': { borderColor: '#3b82f6', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }
                }}
              >
                <CardContent sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>

                  {/* En-tête de la carte (Avatar + Nom + Bouton Supprimer) */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                      <Avatar sx={{ bgcolor: '#eff6ff', color: '#2563eb', fontWeight: 'bold', width: 48, height: 48 }}>
                        {p.nom?.charAt(0)}{p.prenom?.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" fontWeight="800" color="#111827" sx={{ lineHeight: 1.2 }}>
                          {p.nom} {p.prenom}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" fontWeight="600">
                          CIN: {p.cin}
                        </Typography>
                      </Box>
                    </Box>
                    <IconButton size="small" sx={{ color: '#9ca3af', '&:hover': { color: '#ef4444', bgcolor: '#fee2e2' } }} onClick={() => confirmerSuppression(p)} title="Supprimer le dossier">
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  <Divider sx={{ my: 1.5, borderColor: '#f3f4f6' }} />

                  {/* Informations médicales */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="body2" color="text.secondary">Naissance</Typography>
                    <Typography variant="body2" fontWeight="600" color="#374151">{p.dateNaissance}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Groupe Sanguin</Typography>
                    <Chip
                      label={p.groupeSanguin || "Inconnu"}
                      size="small"
                      sx={{
                        bgcolor: p.groupeSanguin ? '#fee2e2' : '#f3f4f6',
                        color: p.groupeSanguin ? '#ef4444' : '#6b7280',
                        fontWeight: 'bold',
                        borderRadius: 1.5
                      }}
                    />
                  </Box>

                  {/* Zone des antécédents */}
                  <Box sx={{ mt: 'auto', p: 1.5, bgcolor: '#f9fafb', borderRadius: 2, border: '1px solid #f3f4f6' }}>
                    <Typography variant="caption" color="text.secondary" display="block" mb={0.5} fontWeight="600">
                      Antécédents cliniques
                    </Typography>
                    <Typography
                      variant="body2"
                      color={p.antecedents && p.antecedents !== 'Aucun' ? '#d97706' : '#9ca3af'}
                      fontWeight={p.antecedents && p.antecedents !== 'Aucun' ? '600' : 'normal'}
                      sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                    >
                      {p.antecedents || 'Aucun signalement'}
                    </Typography>
                  </Box>

                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* --- MODALE D'AJOUT --- */}
      <Dialog open={openModal} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: '800', color: '#111827', display: 'flex', alignItems: 'center', pb: 2 }}>
          <PersonAddIcon sx={{ color: '#2563eb', mr: 1.5 }} />
          Nouveau Dossier Patient
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 3 }}>
          {erreurFormulaire && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{erreurFormulaire}</Alert>}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              label="CIN (Carte d'Identité) *"
              fullWidth variant="outlined" value={nouveauPatient.cin}
              onChange={(e) => setNouveauPatient({ ...nouveauPatient, cin: e.target.value })}
              InputProps={{ startAdornment: <InputAdornment position="start"><BadgeIcon color="action" /></InputAdornment> }}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
              <TextField label="Nom *" fullWidth variant="outlined" value={nouveauPatient.nom} onChange={(e) => setNouveauPatient({ ...nouveauPatient, nom: e.target.value })} />
              <TextField label="Prénom *" fullWidth variant="outlined" value={nouveauPatient.prenom} onChange={(e) => setNouveauPatient({ ...nouveauPatient, prenom: e.target.value })} />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
              <FormControl fullWidth variant="outlined">
                <InputLabel shrink htmlFor="date-naissance">Date de Naissance *</InputLabel>
                <OutlinedInput
                  id="date-naissance" type="date" notched={true} label="Date de Naissance *"
                  value={nouveauPatient.dateNaissance}
                  onChange={(e) => {
                    if (e.target.value > aujourdhui) {
                      setErreurFormulaire("Date invalide.");
                      setNouveauPatient({ ...nouveauPatient, dateNaissance: aujourdhui });
                    } else {
                      setErreurFormulaire(null);
                      setNouveauPatient({ ...nouveauPatient, dateNaissance: e.target.value });
                    }
                  }}
                  inputProps={{ max: aujourdhui }}
                />
              </FormControl>
              <FormControl fullWidth variant="outlined">
                <InputLabel id="groupe-sanguin-label">Groupe Sanguin *</InputLabel>
                <Select
                  labelId="groupe-sanguin-label" value={nouveauPatient.groupeSanguin} label="Groupe Sanguin *"
                  onChange={(e) => setNouveauPatient({ ...nouveauPatient, groupeSanguin: e.target.value })}
                >
                  {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(g => (
                    <MenuItem key={g} value={g} sx={{ fontWeight: 'bold' }}>{g}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
            <TextField
              label="Antécédents médicaux / Allergies" multiline rows={3} fullWidth variant="outlined"
              placeholder="Ex: Diabète... Laissez vide si 'Aucun'" value={nouveauPatient.antecedents}
              onChange={(e) => setNouveauPatient({ ...nouveauPatient, antecedents: e.target.value })}
              InputProps={{ startAdornment: <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}><MedicalInformationIcon color="action" /></InputAdornment> }}
            />
          </Box>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2.5, justifyContent: 'space-between', bgcolor: '#f9fafb' }}>
          <Button onClick={handleClose} color="inherit" sx={{ fontWeight: '600' }}>Annuler</Button>
          <Button onClick={handleAjouterPatient} variant="contained" sx={{ px: 4 }}>Enregistrer</Button>
        </DialogActions>
      </Dialog>

      {/* --- MODALE DE SUPPRESSION --- */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)} maxWidth="sm" PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', color: '#ef4444', fontWeight: '800' }}>
          <WarningAmberIcon sx={{ mr: 1.5 }} /> Confirmation requise
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: '#374151', mt: 1 }}>
            Vous allez supprimer le dossier de <strong>{patientASupprimer?.nom} {patientASupprimer?.prenom}</strong>.
            Toutes ses données médicales seront effacées. Cette action est irréversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, bgcolor: '#f9fafb' }}>
          <Button onClick={() => setOpenDeleteDialog(false)} color="inherit" sx={{ fontWeight: '600' }}>Annuler</Button>
          <Button onClick={handleSupprimerPatient} variant="contained" color="error" sx={{ px: 3 }}>Supprimer définitivement</Button>
        </DialogActions>
      </Dialog>

      {/* Notifications Snackbar */}
      <Snackbar open={toast.open} autoHideDuration={4000} onClose={handleCloseToast} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%', fontWeight: '600', borderRadius: 2 }}>
          {toast.message}
        </Alert>
      </Snackbar>

    </Box>
  );
}

export default ListePatients;