import React, { useState } from 'react';
import { Box, Button, TextField, MenuItem, FormControl, InputLabel, Select, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

function AjouterPatient() {
  const [open, setOpen] = useState(false);

  const [patient, setPatient] = useState({
    cin: '',
    nom: '',
    prenom: '',
    dateNaissance: '',
    groupeSanguin: '',
    antecedentsMedicaux: ''
  });

  const groupesSanguins = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  // 📅 La vraie date d'aujourd'hui pour bloquer le futur
  const dateAujourdhui = new Date().toISOString().split('T')[0];

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setPatient({ cin: '', nom: '', prenom: '', dateNaissance: '', groupeSanguin: '', antecedentsMedicaux: '' });
  };

  const gererSoumission = (e) => {
    e.preventDefault();

    // Envoi des données vers ton PatientController
    fetch('http://localhost:8080/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patient)
    })
    .then(response => {
      if (response.ok) {
        alert("🎉 Patient enregistré avec succès !");
        handleClose();
        window.location.reload();
      } else {
        alert("❌ Erreur lors de l'enregistrement. Vérifiez que la CIN n'existe pas déjà.");
      }
    })
    .catch(error => {
      console.error("Erreur de communication :", error);
      alert("❌ Impossible de joindre le serveur. Vérifiez que Spring Boot est bien allumé et que @CrossOrigin est présent.");
    });
  };

  return (
    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
      <Button
        variant="contained"
        startIcon={<PersonAddIcon />}
        onClick={handleOpen}
        sx={{ backgroundColor: '#2980b9', '&:hover': { backgroundColor: '#1c5980' }, fontWeight: 'bold', textTransform: 'none', padding: '10px 20px' }}
      >
        Admettre un Nouveau Patient
      </Button>

      <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold', color: '#2c3e50', borderBottom: '1px solid #e0e0e0' }}>
          📋 Fiche d'Admission
        </DialogTitle>

        <form onSubmit={gererSoumission}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 3 }}>

            <TextField
              label="Numéro de CIN"
              required
              fullWidth
              value={patient.cin}
              onChange={(e) => setPatient({ ...patient, cin: e.target.value })}
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Nom"
                required
                fullWidth
                value={patient.nom}
                onChange={(e) => setPatient({ ...patient, nom: e.target.value })}
              />
              <TextField
                label="Prénom"
                required
                fullWidth
                value={patient.prenom}
                onChange={(e) => setPatient({ ...patient, prenom: e.target.value })}
              />
            </Box>

            {/* Champ ultra-sécurisé contre les dates futures */}
            {/* Champ ultra-sécurisé contre les dates futures */}
                        <TextField
                          label="Date de Naissance"
                          type="date"
                          required
                          fullWidth
                          InputLabelProps={{ shrink: true }}
                          inputProps={{
                            max: new Date().toISOString().split('T')[0] // Bloque le calendrier visuel
                          }}
                          value={patient.dateNaissance}
                          onChange={(e) => {
                            const dateSaisie = e.target.value;
                            const dateAujourdhui = new Date().toISOString().split('T')[0];

                            // Si l'utilisateur force une date future au clavier...
                            if (dateSaisie > dateAujourdhui) {
                              alert("⚠️ Impossible : Un patient ne peut pas naître dans le futur !");
                              setPatient({ ...patient, dateNaissance: dateAujourdhui }); // On remet la date d'aujourd'hui
                            } else {
                              setPatient({ ...patient, dateNaissance: dateSaisie });
                            }
                          }}
                        />

            <FormControl fullWidth required>
              <InputLabel>Groupe Sanguin</InputLabel>
              <Select
                value={patient.groupeSanguin}
                label="Groupe Sanguin"
                onChange={(e) => setPatient({ ...patient, groupeSanguin: e.target.value })}
              >
                {groupesSanguins.map((groupe) => (
                  <MenuItem key={groupe} value={groupe}>{groupe}</MenuItem>
                ))}
              </Select>
            </FormControl>

          </DialogContent>

          <DialogActions sx={{ p: 2.5, borderTop: '1px solid #e0e0e0' }}>
            <Button onClick={handleClose} color="inherit">Annuler</Button>
            <Button type="submit" variant="contained" color="success" sx={{ fontWeight: 'bold' }}>
              Enregistrer
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}

export default AjouterPatient;