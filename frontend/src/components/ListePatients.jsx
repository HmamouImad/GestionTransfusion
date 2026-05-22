import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, InputAdornment, Chip, Divider, Stack, FormControl, InputLabel, Select, OutlinedInput, IconButton, DialogContentText, Alert
} from '@mui/material';

// Icônes
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import AirlineSeatFlatIcon from '@mui/icons-material/AirlineSeatFlat';
import BadgeIcon from '@mui/icons-material/Badge';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

function ListePatients() {
  const [patients, setPatients] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [patientASupprimer, setPatientASupprimer] = useState(null);
  const [erreurFormulaire, setErreurFormulaire] = useState(null);

  // RÉCUPÉRATION DU MÉDECIN CONNECTÉ
  const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateur')) || {};

  const aujourdhui = new Date().toISOString().split('T')[0];

  const [nouveauPatient, setNouveauPatient] = useState({
    cin: '',
    nom: '',
    prenom: '',
    dateNaissance: '',
    groupeSanguin: '',
    antecedents: ''
  });

  const chargerPatients = () => {
    fetch('http://localhost:8080/api/patients')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          // LE FILTRE DE RÉCUPÉRATION : On affiche TOUT le monde (anciens + nouveaux)
          const mesPatients = data.filter(p => {
            // SCÉNARIO 1 : Si le patient n'a pas de médecin (ancienne donnée BDD), on l'affiche obligatoirement !
            if (!p.medecin) return true;

            const idMedecinDuPatient = typeof p.medecin === 'object' ? p.medecin.id : p.medecin;

            // SCÉNARIO 2 : Si l'ID du médecin est 0 ou invalide, c'est aussi une ancienne donnée, on l'affiche !
            if (String(idMedecinDuPatient) === '0' || !idMedecinDuPatient) return true;

            // SCÉNARIO 3 : C'est un nouveau patient, on l'affiche uniquement s'il a été créé par le médecin connecté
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
          chargerPatients();
        } else {
          const errorText = await res.text();
          alert(`❌ Échec de la suppression :\n${errorText}`);
        }
      } catch (err) {
        console.error("Erreur de suppression :", err);
        alert("❌ Impossible de contacter le serveur.");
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
        chargerPatients();
      } else {
        const errorText = await res.text();
        setErreurFormulaire(`Refusé par la base de données : ${errorText}`);
      }
    } catch (err) {
      console.error("Erreur connexion serveur :", err);
      setErreurFormulaire("Impossible de contacter le serveur Spring Boot.");
    }
  };

  return (
    <Box sx={{ mt: 3, px: 2, pb: 5 }}>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" color="#2c3e50" fontWeight="800" sx={{ display: 'flex', alignItems: 'center' }}>
          <AirlineSeatFlatIcon sx={{ color: '#e74c3c', mr: 2, fontSize: 35 }} />
          Mes Dossiers Patients
        </Typography>

        <Button
          variant="contained"
          color="primary"
          startIcon={<PersonAddIcon />}
          onClick={handleOpen}
          sx={{ backgroundColor: '#2980b9', '&:hover': { backgroundColor: '#1c5980' }, fontWeight: 'bold' }}
        >
          Nouveau Patient
        </Button>
      </Box>

      <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 2, borderTop: '5px solid #3498db' }}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead sx={{ backgroundColor: '#f1f2f6' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', color: '#2c3e50' }}>CIN</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#2c3e50' }}>Nom & Prénom</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#2c3e50' }}>Date de Naissance</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#2c3e50', textAlign: 'center' }}>Groupe Sanguin</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#2c3e50' }}>Antécédents</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#2c3e50', textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {patients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary', fontStyle: 'italic' }}>
                  Aucun patient disponible dans le système.
                </TableCell>
              </TableRow>
            ) : (
              patients.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell sx={{ color: '#7f8c8d', fontWeight: 'bold' }}>{p.cin}</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '1.05rem' }}>{p.nom} {p.prenom}</TableCell>
                  <TableCell>{p.dateNaissance}</TableCell>
                  <TableCell sx={{ textAlign: 'center' }}>
                    <Chip label={p.groupeSanguin || "Inconnu"} size="small" color="error" variant="outlined" sx={{ fontWeight: 'bold' }} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color={!p.antecedents || p.antecedents === 'Aucun' ? 'textSecondary' : '#e67e22'} fontWeight={p.antecedents && p.antecedents !== 'Aucun' ? 'bold' : 'normal'}>
                      {p.antecedents || 'Aucun'}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ textAlign: 'center' }}>
                    <IconButton color="error" onClick={() => confirmerSuppression(p)} title="Supprimer ce patient">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* --- MODALE D'AJOUT D'UN PATIENT --- */}
      <Dialog open={openModal} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold', color: '#2c3e50', display: 'flex', alignItems: 'center', pb: 1 }}>
          <PersonAddIcon sx={{ color: '#3498db', mr: 1 }} />
          Création d'un dossier patient
        </DialogTitle>
        <Divider />
        <DialogContent>

          {erreurFormulaire && (
            <Alert severity="error" sx={{ mb: 2, fontWeight: 'bold' }}>
              {erreurFormulaire}
            </Alert>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
            <TextField
              label="CIN (Carte d'Identité) *"
              fullWidth
              variant="outlined"
              value={nouveauPatient.cin}
              onChange={(e) => setNouveauPatient({ ...nouveauPatient, cin: e.target.value })}
              InputProps={{ startAdornment: <InputAdornment position="start"><BadgeIcon color="action" /></InputAdornment> }}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
              <TextField
                label="Nom (Nom de famille) *"
                fullWidth
                variant="outlined"
                value={nouveauPatient.nom}
                onChange={(e) => setNouveauPatient({ ...nouveauPatient, nom: e.target.value })}
              />
              <TextField
                label="Prénom *"
                fullWidth
                variant="outlined"
                value={nouveauPatient.prenom}
                onChange={(e) => setNouveauPatient({ ...nouveauPatient, prenom: e.target.value })}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
              <FormControl fullWidth variant="outlined">
                <InputLabel shrink htmlFor="date-naissance-input">Date de Naissance *</InputLabel>
                <OutlinedInput
                  id="date-naissance-input"
                  type="date"
                  notched={true}
                  label="Date de Naissance *"
                  value={nouveauPatient.dateNaissance}
                  onChange={(e) => {
                    if (e.target.value > aujourdhui) {
                      setErreurFormulaire("Date invalide : impossible de naître dans le futur !");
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
                  labelId="groupe-sanguin-label"
                  value={nouveauPatient.groupeSanguin}
                  onChange={(e) => setNouveauPatient({ ...nouveauPatient, groupeSanguin: e.target.value })}
                  label="Groupe Sanguin *"
                >
                  {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(g => (
                    <MenuItem key={g} value={g} sx={{ fontWeight: 'bold' }}>{g}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
            <TextField
              label="Antécédents médicaux / Allergies"
              multiline
              rows={2}
              fullWidth
              variant="outlined"
              placeholder="Ex: Diabète, allergie à la pénicilline... Laissez vide si 'Aucun'"
              value={nouveauPatient.antecedents}
              onChange={(e) => setNouveauPatient({ ...nouveauPatient, antecedents: e.target.value })}
              InputProps={{ startAdornment: <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}><MedicalInformationIcon color="action" /></InputAdornment> }}
            />
          </Box>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
          <Button onClick={handleClose} color="inherit" sx={{ fontWeight: 'bold' }}>Annuler</Button>
          <Button onClick={handleAjouterPatient} variant="contained" sx={{ backgroundColor: '#27ae60', '&:hover': { backgroundColor: '#2ecc71' }, fontWeight: 'bold', px: 3 }}>
            VALIDER LE DOSSIER
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)} maxWidth="sm">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', color: '#e74c3c', fontWeight: 'bold' }}>
          <WarningAmberIcon sx={{ mr: 1 }} /> Confirmation de suppression
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ fontSize: '1.1rem', color: '#2c3e50' }}>
            Êtes-vous sûr de vouloir supprimer le dossier médical de <strong>{patientASupprimer?.nom} {patientASupprimer?.prenom}</strong> (CIN : {patientASupprimer?.cin}) ?
            <br /><br /><span style={{ color: '#e74c3c', fontSize: '0.9rem' }}>⚠️ Cette action est irréversible.</span>
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenDeleteDialog(false)} color="inherit" sx={{ fontWeight: 'bold' }}>Annuler</Button>
          <Button onClick={handleSupprimerPatient} variant="contained" color="error" sx={{ fontWeight: 'bold' }}>Supprimer définitivement</Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
}

export default ListePatients;