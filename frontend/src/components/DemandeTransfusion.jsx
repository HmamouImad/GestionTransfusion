import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, Button, MenuItem, FormControl, InputLabel, Select,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Tabs, Tab,
  Avatar, InputAdornment, Divider, OutlinedInput, Stack, IconButton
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
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'; // 💡 Icône PDF rajoutée

// 📄 Imports pour le PDF (rétabli)
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function DemandeTransfusion() {
  const [tabIndex, setTabIndex] = useState(0);
  const [demandes, setDemandes] = useState([]);
  const [patients, setPatients] = useState([]);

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
    fetch('http://localhost:8080/api/transfusions')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const demandesFormatees = data.map(item => ({
            id: item.id,
            patientId: item.patient ? item.patient.id : '',
            patientNom: item.patient ? `${item.patient.nom} ${item.patient.prenom}` : 'Inconnu',
            patientGroupe: item.patient ? item.patient.groupeSanguin : 'Inconnu', // Ajouté pour le PDF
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

    fetch('http://localhost:8080/api/patients')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          // 💡 LE FILTRE DE CONFIDENTIALITÉ (Secret Médical) RESTE ICI
          const mesPatients = data.filter(p => {
            if (!p.medecin) return false;
            const idMedecinDuPatient = typeof p.medecin === 'object' ? p.medecin.id : p.medecin;
            return String(idMedecinDuPatient) === String(medecin.id);
          });
          setPatients(mesPatients);
        }
      })
      .catch(err => console.error("Erreur API Patients :", err));
  };

  useEffect(() => {
    chargerDonnees();
  }, []);

  const handleCreerDemande = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8080/api/transfusions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nouvelleDemande)
      });

      if (res.ok) {
        alert("✅ Demande de transfusion envoyée instantanément !");
        setNouvelleDemande({
          patientId: '', typeProduit: '', quantitePoches: 1,
          degreUrgence: 'MOYENNE', service: medecin.service || 'Urgences',
          medecinEmail: medecin.email, remarque: ''
        });
        chargerDonnees();
        setTabIndex(1);
      } else {
        const errorText = await res.text();
        alert(`❌ Le serveur a refusé :\n\nDétail : ${errorText}`);
      }
    } catch (err) {
      console.error("Erreur connexion :", err);
      alert("❌ Impossible de contacter le serveur.");
    }
  };

  const handleConfirmerTransfusion = async (id) => {
    if (!window.confirm("Confirmer que la poche de sang a bien été transfusée au patient ?")) return;

    try {
      const res = await fetch(`http://localhost:8080/api/transfusions/${id}/statut?statut=TRANSFUSÉE`, {
        method: 'PUT'
      });
      if (res.ok) {
        alert("✅ Transfusion confirmée ! Le dossier est archivé.");
        chargerDonnees();
      }
    } catch (err) {
      console.error("Erreur :", err);
    }
  };

  // 📄 FONCTION PDF RÉTABLIE
  const genererPDF = (demande) => {
    const doc = new jsPDF();
    const dateGeneration = new Date().toLocaleDateString();

    // En-tête
    doc.setFontSize(16);
    doc.setTextColor(192, 57, 43); // Rouge foncé
    doc.text("CHU - CENTRE DE TRANSFUSION SANGUINE", 105, 20, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Document généré le: ${dateGeneration}`, 105, 28, { align: 'center' });

    doc.setFontSize(14);
    doc.setTextColor(44, 62, 80);
    doc.text("FICHE DE DEMANDE DE TRANSFUSION", 105, 40, { align: 'center' });

    // Tableau des informations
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
      headStyles: { fillColor: [41, 128, 185] }, // Bleu médical
      styles: { fontSize: 11, cellPadding: 4 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 70 } }
    });

    // Signature
    doc.setFontSize(11);
    doc.text("Signature et Cachet du Médecin :", 20, doc.lastAutoTable.finalY + 30);

    // Sauvegarde
    doc.save(`Demande_${demande.id}_${demande.patientNom.replace(/\s+/g, '_')}.pdf`);
  };

  const demandesSuivi = demandes.filter(d => d.statut !== 'TRANSFUSÉE' && d.statut !== 'REJETÉE');
  const demandesHistorique = demandes.filter(d => d.statut === 'TRANSFUSÉE' || d.statut === 'REJETÉE');

  const getBadgeStatut = (statut) => {
    switch(statut) {
      case 'EN_ATTENTE': return <Chip label="En attente" sx={{ bgcolor: '#fff3e0', color: '#f39c12', fontWeight: 'bold' }} />;
      case 'VALIDÉE': return <Chip label="Prête" sx={{ bgcolor: '#e8f5e9', color: '#2ecc71', fontWeight: 'bold' }} />;
      case 'REJETÉE': return <Chip label="Refusée" color="error" sx={{ fontWeight: 'bold' }} />;
      case 'TRANSFUSÉE': return <Chip label="Terminée" sx={{ bgcolor: '#f5f6fa', color: '#7f8c8d', fontWeight: 'bold' }} />;
      default: return <Chip label={statut} />;
    }
  };

  return (
    <Box sx={{ mt: 3, px: 2, pb: 5 }}>
      <Typography variant="h5" color="#2c3e50" fontWeight="800" mb={3}>
        🩸 Centre de Prescription Sanguine
      </Typography>

      <Paper elevation={1} sx={{ mb: 4, backgroundColor: '#ffffff', borderRadius: 2 }}>
        <Tabs value={tabIndex} onChange={(e, newIdx) => setTabIndex(newIdx)} indicatorColor="error" textColor="inherit" variant="fullWidth">
          <Tab icon={<PlaylistAddIcon />} label="Nouvelle Demande" sx={{ fontWeight: 'bold' }} />
          <Tab icon={<AccessTimeIcon />} label={`Suivi en direct (${demandesSuivi.length})`} sx={{ fontWeight: 'bold' }} />
          <Tab icon={<HistoryIcon />} label="Historique Clinique" sx={{ fontWeight: 'bold' }} />
        </Tabs>
      </Paper>

      {tabIndex === 0 && (
        <Paper elevation={3} sx={{ p: { xs: 3, md: 5 }, borderRadius: 4, backgroundColor: '#ffffff', borderTop: '6px solid #e74c3c' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
            <Avatar sx={{ bgcolor: '#ffebee', color: '#e74c3c', width: 56, height: 56, mr: 2 }}>
              <LocalHospitalIcon fontSize="large" />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight="bold" color="#2c3e50">Prescription Médicale</Typography>
              <Typography variant="body2" color="textSecondary">Commandez des poches de sang pour vos patients.</Typography>
            </Box>
          </Box>
          <Divider sx={{ mb: 4 }} />
          <Box component="form" onSubmit={handleCreerDemande}>
            <Stack spacing={4}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                <FormControl fullWidth required variant="outlined">
                  <InputLabel>Sélectionner le Patient</InputLabel>
                  <Select
                    value={nouvelleDemande.patientId}
                    onChange={(e) => setNouvelleDemande({ ...nouvelleDemande, patientId: e.target.value })}
                    label="Sélectionner le Patient"
                    startAdornment={<InputAdornment position="start"><PersonIcon color="action" /></InputAdornment>}
                  >
                    {patients.length === 0 && <MenuItem disabled>Aucun patient trouvé</MenuItem>}
                    {patients.map(p => (
                      <MenuItem key={p.id} value={p.id}>{p.nom} {p.prenom} (CIN: {p.cin})</MenuItem>
                    ))}
                  </Select>
                </FormControl>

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
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                <TextField
                  label="Nombre de Poches" type="number" fullWidth required variant="outlined"
                  inputProps={{ min: 1, max: 10 }} value={nouvelleDemande.quantitePoches}
                  onChange={(e) => setNouvelleDemande({ ...nouvelleDemande, quantitePoches: e.target.value })}
                  InputProps={{ startAdornment: <InputAdornment position="start"><NumbersIcon color="action" /></InputAdornment> }}
                />
                <FormControl fullWidth required variant="outlined">
                  <InputLabel>Degré d'Urgence</InputLabel>
                  <Select
                    value={nouvelleDemande.degreUrgence}
                    onChange={(e) => setNouvelleDemande({ ...nouvelleDemande, degreUrgence: e.target.value })}
                    label="Degré d'Urgence"
                    startAdornment={<InputAdornment position="start"><WarningIcon color={nouvelleDemande.degreUrgence === 'VITALE' ? 'error' : 'warning'} /></InputAdornment>}
                  >
                    <MenuItem value="VITALE" sx={{ color: '#c0392b', fontWeight: 'bold' }}>🚨 URGENCE VITALE</MenuItem>
                    <MenuItem value="HAUTE" sx={{ color: '#d35400', fontWeight: 'bold' }}>⚠️ Urgence Haute</MenuItem>
                    <MenuItem value="MOYENNE">Moyenne (Standard)</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
              <TextField
                label="Remarques cliniques / Diagnostics obligatoires" multiline rows={3} fullWidth variant="outlined"
                value={nouvelleDemande.remarque} onChange={(e) => setNouvelleDemande({ ...nouvelleDemande, remarque: e.target.value })}
                InputProps={{ startAdornment: <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}><NoteAltIcon color="action" /></InputAdornment> }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <Button type="submit" variant="contained" size="large" startIcon={<SendIcon />} sx={{ backgroundColor: '#e74c3c', px: 6, py: 1.5, fontWeight: 'bold', borderRadius: '30px' }}>
                  TRANSMETTRE LA DEMANDE
                </Button>
              </Box>
            </Stack>
          </Box>
        </Paper>
      )}

      {tabIndex === 1 && (
        <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f1f2f6' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Patient</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Produit Sanguin</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Poches</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Urgence</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>État d'Avancement</TableCell>
                <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {demandesSuivi.map((d) => (
                <TableRow key={d.id} hover>
                  <TableCell sx={{ fontWeight: 'bold' }}>{d.patientNom}</TableCell>
                  <TableCell><Chip label={d.typeProduit} size="small" color="error" sx={{ fontWeight: 'bold' }} /></TableCell>
                  <TableCell>{d.quantitePoches}</TableCell>
                  <TableCell><Chip label={d.degreUrgence} size="small" sx={{ backgroundColor: d.degreUrgence === 'VITALE' ? '#ffebee' : '#fff3e0', color: d.degreUrgence === 'VITALE' ? '#c62828' : '#ef6c00', fontWeight: 'bold' }} /></TableCell>
                  <TableCell>{getBadgeStatut(d.statut)}</TableCell>
                  <TableCell align="center">
                    <Stack direction="row" spacing={1} justifyContent="center">
                      {d.statut === 'VALIDÉE' ? (
                        <Button variant="contained" color="success" size="small" startIcon={<CheckCircleIcon />} onClick={() => handleConfirmerTransfusion(d.id)}>
                          Transfuser
                        </Button>
                      ) : (
                        <Typography variant="caption" color="text.secondary" fontStyle="italic" sx={{ mt: 1, mr: 1 }}>En préparation...</Typography>
                      )}
                      <IconButton color="error" onClick={() => genererPDF(d)} title="Télécharger le PDF">
                        <PictureAsPdfIcon />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {tabIndex === 2 && (
        <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f1f2f6' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Patient</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Produit Sanguin</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Quantité</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Statut Final</TableCell>
                <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Document</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {demandesHistorique.map((d) => (
                <TableRow key={d.id} hover>
                  <TableCell fontWeight="bold">{d.patientNom}</TableCell>
                  <TableCell><Chip label={d.typeProduit} size="small" variant="outlined" sx={{ fontWeight: 'bold' }} /></TableCell>
                  <TableCell>{d.quantitePoches} poche(s)</TableCell>
                  <TableCell>{getBadgeStatut(d.statut)}</TableCell>
                  <TableCell align="center">
                    <Button variant="outlined" color="error" size="small" startIcon={<PictureAsPdfIcon />} onClick={() => genererPDF(d)}>
                      PDF
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

export default DemandeTransfusion;