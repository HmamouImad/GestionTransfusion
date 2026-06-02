import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, Button, MenuItem, FormControl, InputLabel, Select,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Tabs, Tab,
  Avatar, InputAdornment, Divider, OutlinedInput, Stack, IconButton, Snackbar, Alert,
  Stepper, Step, StepLabel, Card, CardContent, Grid
} from '@mui/material';

// 📦 Icônes
import SendIcon from '@mui/icons-material/Send';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import HistoryIcon from '@mui/icons-material/History';
import PersonIcon from '@mui/icons-material/Person';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import NumbersIcon from '@mui/icons-material/Numbers';
import WarningIcon from '@mui/icons-material/Warning';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import NoteAltIcon from '@mui/icons-material/NoteAlt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

// 📄 Imports pour le PDF
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function DemandeTransfusion() {
  const [tabIndex, setTabIndex] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [demandes, setDemandes] = useState([]);
  const [patients, setPatients] = useState([]);

  // État pour gérer la notification (Snackbar)
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const medecin = JSON.parse(localStorage.getItem('utilisateur')) || { nom: 'Dr. Amrani', email: 'medecin@chu.ma' };

  const [nouvelleDemande, setNouvelleDemande] = useState({
    patientId: '',
    typeProduit: '',
    quantitePoches: 1,
    degreUrgence: 'MOYENNE',
    service: medecin.service || 'Urgences',
    medecinEmail: medecin.email,
    remarque: ''
  });

  const chargerDonnees = () => {
    // 1. Chargement des demandes de transfusion
    fetch('http://localhost:8080/api/transfusions')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const demandesFormatees = data.map(item => ({
            id: item.id,
            patientId: item.patient ? item.patient.id : '',
            patientNom: item.patient ? `${item.patient.nom} ${item.patient.prenom}` : 'Inconnu',
            patientGroupe: item.patient ? item.patient.groupeSanguin : 'Inconnu',
            typeProduit: item.typeProduit,
            quantitePoches: item.nombrePoches,
            degreUrgence: item.degreBesoin,
            service: item.service,
            statut: item.statut,
            dateValidation: item.dateTransfusion,
            medecinEmail: item.medecin ? item.medecin.email : ''
          }));

          const mesDemandes = demandesFormatees.filter(d => d.medecinEmail === medecin.email);
          setDemandes(mesDemandes);
        }
      })
      .catch(err => console.error("Erreur API Demandes :", err));

    // 2. Chargement de TOUS les patients (Filtre retiré)
    fetch('http://localhost:8080/api/patients')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          // 💡 On stocke directement tous les patients reçus du serveur
          setPatients(data);
        }
      })
      .catch(err => console.error("Erreur API Patients :", err));
  };

  useEffect(() => {
    chargerDonnees();
  }, []);

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setToast({ ...toast, open: false });
  };

  // Navigation du Stepper
  const handleNext = () => setActiveStep((prev) => prev + 1);
  const handleBack = () => setActiveStep((prev) => prev - 1);

  const handleCreerDemande = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8080/api/transfusions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nouvelleDemande)
      });

      if (res.ok) {
        setToast({ open: true, message: 'Demande de transfusion transmise avec succès !', severity: 'success' });
        setNouvelleDemande({
          patientId: '', typeProduit: '', quantitePoches: 1,
          degreUrgence: 'MOYENNE', service: medecin.service || 'Urgences',
          medecinEmail: medecin.email, remarque: ''
        });
        setActiveStep(0);
        chargerDonnees();
        setTabIndex(1);
      } else {
        const errorText = await res.text();
        setToast({ open: true, message: `Le serveur a refusé : ${errorText}`, severity: 'error' });
      }
    } catch (err) {
      console.error("Erreur connexion :", err);
      setToast({ open: true, message: "Impossible de contacter le serveur.", severity: 'error' });
    }
  };

  const handleConfirmerTransfusion = async (id) => {
    if (!window.confirm("Confirmer que la poche de sang a bien été transfusée au patient ?")) return;

    try {
      const res = await fetch(`http://localhost:8080/api/transfusions/${id}/statut?statut=TRANSFUSÉE`, {
        method: 'PUT'
      });
      if (res.ok) {
        setToast({ open: true, message: 'Transfusion confirmée ! Le dossier est archivé.', severity: 'success' });
        chargerDonnees();
      }
    } catch (err) {
      console.error("Erreur :", err);
      setToast({ open: true, message: "Erreur lors de la confirmation.", severity: 'error' });
    }
  };

  const genererPDF = (demande) => {
    const doc = new jsPDF();
    const dateGeneration = new Date().toLocaleDateString();

    doc.setFontSize(16);
    doc.setTextColor(192, 57, 43);
    doc.text("CHU - CENTRE DE TRANSFUSION SANGUINE", 105, 20, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Document généré le: ${dateGeneration}`, 105, 28, { align: 'center' });

    doc.setFontSize(14);
    doc.setTextColor(44, 62, 80);
    doc.text("FICHE DE DEMANDE DE TRANSFUSION", 105, 40, { align: 'center' });

    autoTable(doc, {
      startY: 50,
      head: [['Champs', 'Détails des informations']],
      body: [
        ['N° de la Demande', `REF-${demande.id}`],
        ['Médecin Demandeur', demande.medecinNom ? `Dr. ${demande.medecinNom}` : medecin.nom],
        ['Nom du Patient', demande.patientNom],
        ['Groupe Sanguin', demande.patientGroupe],
        ['Produit Sanguin Requis', demande.typeProduit],
        ['Quantité', `${demande.quantitePoches} poche(s)`],
        ["Degré d'Urgence", demande.degreUrgence],
        ['Statut Actuel', demande.statut],
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 11, cellPadding: 4 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 70 } }
    });

    doc.setFontSize(11);
    doc.text("Signature et Cachet du Médecin :", 20, doc.lastAutoTable.finalY + 30);
    doc.save(`Demande_${demande.id}_${demande.patientNom.replace(/\s+/g, '_')}.pdf`);
  };

  const demandesSuivi = demandes.filter(d => d.statut !== 'TRANSFUSÉE' && d.statut !== 'REJETÉE');
  const demandesHistorique = demandes.filter(d => d.statut === 'TRANSFUSÉE' || d.statut === 'REJETÉE');

  const getBadgeStatut = (statut) => {
    switch(statut) {
      case 'EN_ATTENTE': return <Chip label="En attente" sx={{ bgcolor: '#fef3c7', color: '#d97706', fontWeight: 'bold' }} />;
      case 'VALIDÉE': return <Chip label="Prête" sx={{ bgcolor: '#d1fae5', color: '#059669', fontWeight: 'bold' }} />;
      case 'REJETÉE': return <Chip label="Refusée" color="error" sx={{ fontWeight: 'bold' }} />;
      case 'TRANSFUSÉE': return <Chip label="Terminée" sx={{ bgcolor: '#f3f4f6', color: '#4b5563', fontWeight: 'bold' }} />;
      default: return <Chip label={statut} />;
    }
  };

  const etapesFormulaire = ['Choix du Patient', 'Détails de la Prescription', 'Validation'];

  return (
    <Box sx={{ mt: 3, px: 2, pb: 5 }}>
      <Typography variant="h5" color="#111827" fontWeight="800" mb={3} sx={{ display: 'flex', alignItems: 'center' }}>
        <BloodtypeIcon sx={{ color: '#ef4444', mr: 1.5, fontSize: 32 }} />
        Centre de Prescription Sanguine
      </Typography>

      <Paper variant="outlined" sx={{ mb: 4, backgroundColor: '#ffffff', borderRadius: 2 }}>
        <Tabs value={tabIndex} onChange={(e, newIdx) => setTabIndex(newIdx)} indicatorColor="primary" textColor="primary" variant="fullWidth">
          <Tab icon={<PlaylistAddIcon />} label="Nouvelle Demande" sx={{ fontWeight: 'bold' }} />
          <Tab icon={<AccessTimeIcon />} label={`Suivi en direct (${demandesSuivi.length})`} sx={{ fontWeight: 'bold' }} />
          <Tab icon={<HistoryIcon />} label="Historique Clinique" sx={{ fontWeight: 'bold' }} />
        </Tabs>
      </Paper>

      {/* ONGLET 0 : NOUVELLE DEMANDE (STEPPER) */}
      {tabIndex === 0 && (
        <Paper variant="outlined" sx={{ p: { xs: 3, md: 5 }, borderRadius: 3, backgroundColor: '#ffffff' }}>

          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 5 }}>
            {etapesFormulaire.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <Box component="form" onSubmit={handleCreerDemande} sx={{ minHeight: '300px' }}>

            {/* ÉTAPE 1 : Choix du patient */}
            {activeStep === 0 && (
              <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
                <Typography variant="h6" fontWeight="bold" color="#111827" mb={3} align="center">
                  Pour quel patient effectuez-vous cette demande ?
                </Typography>
                <FormControl fullWidth required variant="outlined">
                  <InputLabel>Sélectionner le Patient</InputLabel>
                  <Select
                    value={nouvelleDemande.patientId}
                    onChange={(e) => setNouvelleDemande({ ...nouvelleDemande, patientId: e.target.value })}
                    label="Sélectionner le Patient"
                    startAdornment={<InputAdornment position="start"><PersonIcon color="action" /></InputAdornment>}
                  >
                    {patients.length === 0 && <MenuItem disabled>Aucun patient dans la base de données</MenuItem>}
                    {patients.map(p => (
                      <MenuItem key={p.id} value={p.id} sx={{ py: 1.5 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography fontWeight="bold">{p.nom} {p.prenom}</Typography>
                          <Typography variant="caption" color="text.secondary">CIN: {p.cin} | Groupe: {p.groupeSanguin || 'Non renseigné'}</Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            )}

            {/* ÉTAPE 2 : Prescription */}
            {activeStep === 1 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="h6" fontWeight="bold" color="#111827" mb={4}>
                  Détails du produit sanguin requis
                </Typography>
                <Stack spacing={4}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                    <FormControl fullWidth required variant="outlined">
                      <InputLabel shrink htmlFor="produit-input">Type de produit sanguin</InputLabel>
                      <Select
                        value={nouvelleDemande.typeProduit}
                        onChange={(e) => setNouvelleDemande({ ...nouvelleDemande, typeProduit: e.target.value })}
                        startAdornment={<InputAdornment position="start"><BloodtypeIcon color="error" /></InputAdornment>}
                        input={<OutlinedInput id="produit-input" fullWidth notched={true} label="Type de produit sanguin" />}
                      >
                        {['Sang total', 'Concentré de globules rouges (CGR)', 'Plasma', 'Plaquettes'].map(produit => (
                          <MenuItem key={produit} value={produit} sx={{ fontWeight: 'bold' }}>{produit}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    <TextField
                      label="Nombre de Poches" type="number" fullWidth required variant="outlined"
                      inputProps={{ min: 1, max: 10 }} value={nouvelleDemande.quantitePoches}
                      onChange={(e) => setNouvelleDemande({ ...nouvelleDemande, quantitePoches: e.target.value })}
                      InputProps={{ startAdornment: <InputAdornment position="start"><NumbersIcon color="action" /></InputAdornment> }}
                    />
                  </Stack>

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                    <FormControl fullWidth required variant="outlined">
                      <InputLabel>Degré d'Urgence</InputLabel>
                      <Select
                        value={nouvelleDemande.degreUrgence}
                        onChange={(e) => setNouvelleDemande({ ...nouvelleDemande, degreUrgence: e.target.value })}
                        label="Degré d'Urgence"
                        startAdornment={<InputAdornment position="start"><WarningIcon color={nouvelleDemande.degreUrgence === 'VITALE' ? 'error' : 'warning'} /></InputAdornment>}
                      >
                        <MenuItem value="VITALE" sx={{ color: '#ef4444', fontWeight: 'bold' }}>🚨 URGENCE VITALE</MenuItem>
                        <MenuItem value="HAUTE" sx={{ color: '#d97706', fontWeight: 'bold' }}>⚠️ Urgence Haute</MenuItem>
                        <MenuItem value="MOYENNE">Moyenne (Standard)</MenuItem>
                      </Select>
                    </FormControl>
                  </Stack>

                  <TextField
                    label="Remarques cliniques / Diagnostics (Optionnel)" multiline rows={3} fullWidth variant="outlined"
                    value={nouvelleDemande.remarque} onChange={(e) => setNouvelleDemande({ ...nouvelleDemande, remarque: e.target.value })}
                    InputProps={{ startAdornment: <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}><NoteAltIcon color="action" /></InputAdornment> }}
                  />
                </Stack>
              </Box>
            )}

            {/* ÉTAPE 3 : Validation */}
            {activeStep === 2 && (
              <Box sx={{ maxWidth: 600, mx: 'auto', mt: 2 }}>
                <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                  Veuillez vérifier les informations ci-dessous avant de transmettre la demande au centre de transfusion.
                </Alert>
                <Card variant="outlined" sx={{ borderRadius: 3, bgcolor: '#f9fafb' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight="bold" mb={2} color="#111827" borderBottom="1px solid #e5e7eb" pb={1}>
                      Récapitulatif de la commande
                    </Typography>

                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="caption" color="text.secondary" display="block">Patient cible</Typography>
                        <Typography fontWeight="bold" color="#1f2937">
                          {patients.find(p => p.id === nouvelleDemande.patientId)?.nom} {patients.find(p => p.id === nouvelleDemande.patientId)?.prenom}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="caption" color="text.secondary" display="block">Service demandeur</Typography>
                        <Typography fontWeight="bold" color="#1f2937">{nouvelleDemande.service}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="caption" color="text.secondary" display="block">Produit Sanguin</Typography>
                        <Typography fontWeight="bold" color="#2563eb">{nouvelleDemande.typeProduit}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="caption" color="text.secondary" display="block">Quantité</Typography>
                        <Typography fontWeight="bold" color="#1f2937">{nouvelleDemande.quantitePoches} Poche(s)</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" color="text.secondary" display="block">Niveau d'Urgence</Typography>
                        <Chip
                          label={nouvelleDemande.degreUrgence}
                          size="small"
                          sx={{ mt: 0.5, bgcolor: nouvelleDemande.degreUrgence === 'VITALE' ? '#fee2e2' : '#fef3c7', color: nouvelleDemande.degreUrgence === 'VITALE' ? '#ef4444' : '#d97706', fontWeight: 'bold' }}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Box>
            )}

            {/* Boutons de navigation du Stepper */}
            <Divider sx={{ my: 4 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
                startIcon={<ArrowBackIcon />}
                sx={{ fontWeight: 'bold' }}
              >
                Retour
              </Button>

              {activeStep === etapesFormulaire.length - 1 ? (
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SendIcon />}
                  sx={{ bgcolor: '#2563eb', px: 4, fontWeight: 'bold', borderRadius: 2 }}
                >
                  Confirmer et Envoyer
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  endIcon={<ArrowForwardIcon />}
                  disabled={
                    (activeStep === 0 && !nouvelleDemande.patientId) ||
                    (activeStep === 1 && (!nouvelleDemande.typeProduit || !nouvelleDemande.quantitePoches))
                  }
                  sx={{ px: 4, fontWeight: 'bold', borderRadius: 2 }}
                >
                  Continuer
                </Button>
              )}
            </Box>

          </Box>
        </Paper>
      )}

      {/* ONGLET 1 : SUIVI */}
      {tabIndex === 1 && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f9fafb' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Patient</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Produit Sanguin</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Poches</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Urgence</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>État d'Avancement</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {demandesSuivi.map((d) => (
                <TableRow key={d.id} hover>
                  <TableCell sx={{ fontWeight: 'bold', color: '#111827' }}>{d.patientNom}</TableCell>
                  <TableCell><Chip label={d.typeProduit} size="small" variant="outlined" sx={{ fontWeight: 'bold', borderColor: '#ef4444', color: '#ef4444' }} /></TableCell>
                  <TableCell>{d.quantitePoches}</TableCell>
                  <TableCell><Chip label={d.degreUrgence} size="small" sx={{ backgroundColor: d.degreUrgence === 'VITALE' ? '#fee2e2' : '#fef3c7', color: d.degreUrgence === 'VITALE' ? '#b91c1c' : '#b45309', fontWeight: 'bold' }} /></TableCell>
                  <TableCell>{getBadgeStatut(d.statut)}</TableCell>
                  <TableCell align="center">
                    <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
                      {d.statut === 'VALIDÉE' ? (
                        <Button variant="contained" color="success" size="small" startIcon={<CheckCircleIcon />} onClick={() => handleConfirmerTransfusion(d.id)} sx={{ textTransform: 'none', borderRadius: 2 }}>
                          Transfuser
                        </Button>
                      ) : (
                        <Typography variant="caption" color="text.secondary" fontStyle="italic" sx={{ mt: 1, mr: 1 }}>En préparation...</Typography>
                      )}
                      <IconButton sx={{ color: '#ef4444', bgcolor: '#fee2e2', '&:hover': { bgcolor: '#fca5a5' } }} onClick={() => genererPDF(d)} title="Télécharger le PDF" size="small">
                        <PictureAsPdfIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* ONGLET 2 : HISTORIQUE */}
      {tabIndex === 2 && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f9fafb' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Patient</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Produit Sanguin</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Quantité</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Statut Final</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Document</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {demandesHistorique.map((d) => (
                <TableRow key={d.id} hover>
                  <TableCell sx={{ fontWeight: 'bold', color: '#111827' }}>{d.patientNom}</TableCell>
                  <TableCell><Chip label={d.typeProduit} size="small" variant="outlined" sx={{ fontWeight: 'bold' }} /></TableCell>
                  <TableCell>{d.quantitePoches} poche(s)</TableCell>
                  <TableCell>{getBadgeStatut(d.statut)}</TableCell>
                  <TableCell align="center">
                    <Button variant="outlined" color="primary" size="small" startIcon={<PictureAsPdfIcon />} onClick={() => genererPDF(d)} sx={{ borderRadius: 2 }}>
                      PDF
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%', fontWeight: 'bold', borderRadius: 2 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default DemandeTransfusion;