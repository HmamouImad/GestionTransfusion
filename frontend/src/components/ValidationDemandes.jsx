import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Button, Chip, CircularProgress, Tooltip, Tabs, Tab, IconButton,
  Snackbar, Alert, TextField, InputAdornment, Avatar
} from '@mui/material';

// 📦 Import des icônes
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import CancelIcon from '@mui/icons-material/Cancel';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import HistoryIcon from '@mui/icons-material/History';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import SearchIcon from '@mui/icons-material/Search';

// 📄 Imports pour le PDF
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function ValidationDemandes() {
  const [toutesDemandes, setToutesDemandes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [tabIndex, setTabIndex] = useState(0);

  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [termeRecherche, setTermeRecherche] = useState('');

  const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateur')) || {};

  useEffect(() => {
    chargerDonnees();
  }, []);

  const chargerDonnees = () => {
    setChargement(true);
    fetch('http://localhost:8080/api/transfusions')
      .then(response => {
        if (!response.ok) throw new Error("Erreur lors de la récupération");
        return response.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          const demandesFormatees = data.map(item => {
            const p = item.patient || {};
            const m = item.medecin || {};

            return {
              id: item.id,
              patientNom: p.nom ? `${p.nom} ${p.prenom || ''}` : `Patient #${p.id || 'Inconnu'}`,
              patientGroupe: p.groupeSanguin || '?',
              medecinNom: m.nom ? `Dr. ${m.nom}` : (m.email || 'Médecin Inconnu'),
              service: item.service || 'Non précisé',
              typeProduit: item.typeProduit || 'Non spécifié',
              quantitePoches: item.nombrePoches || 0,
              degreUrgence: item.degreBesoin || 'STANDARD',
              statut: item.statut,
              remarque: item.remarque || "",
              dateTransfusion: item.dateTransfusion || null
            };
          });

          setToutesDemandes(demandesFormatees);
        }
        setChargement(false);
      })
      .catch(error => {
        console.error("Erreur API Spring Boot :", error);
        setChargement(false);
      });
  };

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setToast({ ...toast, open: false });
  };

  const gererStatutDemande = (id, nouveauStatut) => {
    const statutSecurise = encodeURIComponent(nouveauStatut);

    fetch(`http://localhost:8080/api/transfusions/${id}/statut?statut=${statutSecurise}`, {
      method: 'PUT'
    })
    .then(async response => {
      if (response.ok) {
        setToutesDemandes(prevDemandes =>
          prevDemandes.map(d => d.id === id ? { ...d, statut: nouveauStatut } : d)
        );
        setToast({ open: true, message: `Décision enregistrée : Demande #${id} ${nouveauStatut}`, severity: 'success' });
      } else {
        const errorText = await response.text();
        setToast({ open: true, message: `Impossible de valider : ${errorText || "Erreur interne"}`, severity: 'error' });
      }
    })
    .catch(error => {
      console.error("Erreur lors de la mise à jour :", error);
      setToast({ open: true, message: "Erreur de communication avec le serveur.", severity: 'error' });
    });
  };

  const genererBonDélivrance = (demande) => {
    const doc = new jsPDF();
    const dateGeneration = new Date().toLocaleString();

    doc.setFontSize(18);
    doc.setTextColor(192, 57, 43);
    doc.text("CHU HASSAN II - FÈS", 105, 20, { align: 'center' });

    doc.setFontSize(14);
    doc.setTextColor(37, 99, 235);
    doc.text("CENTRE DE TRANSFUSION SANGUINE (CTS)", 105, 30, { align: 'center' });

    doc.setFontSize(16);
    doc.setTextColor(17, 24, 39);
    doc.setFont(undefined, 'bold');
    doc.text("BON DE DÉLIVRANCE & TRANSFUSION SANGUINE", 105, 45, { align: 'center' });
    doc.setFont(undefined, 'normal');

    autoTable(doc, {
      startY: 55,
      head: [['Détails du Patient', 'Informations du Produit Sanguin']],
      body: [
        [`Patient : ${demande.patientNom}`, `Produit : ${demande.typeProduit}`],
        [`Groupe Sanguin : ${demande.patientGroupe}`, `Quantité Délivrée : ${demande.quantitePoches} poche(s)`],
        [`Service : ${demande.service}`, `Urgence : ${demande.degreUrgence}`],
        [`Médecin Prescripteur : ${demande.medecinNom}`, `N° Dossier Demande : REF-${demande.id}`],
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 11, cellPadding: 5 }
    });

    const finalY = doc.lastAutoTable.finalY + 20;

    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(`Édité le : ${dateGeneration}`, 20, finalY);

    doc.rect(20, finalY + 10, 75, 40);
    doc.text("Cachet et Signature du CTS :", 25, finalY + 17);

    doc.rect(115, finalY + 10, 75, 40);
    doc.text("Signature Réceptionnaire (Service) :", 120, finalY + 17);

    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128);
    doc.text("Ce document doit impérativement accompagner la poche de sang et être retourné au CTS après la transfusion.", 105, 280, { align: 'center' });

    doc.save(`Bon_Délivrance_CTS_${demande.id}_${demande.patientNom.replace(/\s+/g, '_')}.pdf`);
  };

  const getBadgeStatut = (statut) => {
    switch(statut) {
      case 'EN_ATTENTE': return <Chip label="En attente" sx={{ bgcolor: '#fef3c7', color: '#d97706', fontWeight: 'bold' }} />;
      case 'VALIDÉE': return <Chip label="Validée (Envoi en cours)" sx={{ bgcolor: '#d1fae5', color: '#059669', fontWeight: 'bold' }} />;
      case 'REJETÉE': return <Chip label="Rejetée (Stock / Erreur)" sx={{ bgcolor: '#fee2e2', color: '#b91c1c', fontWeight: 'bold' }} />;
      case 'TRANSFUSÉE': return <Chip label="Transfusion Terminée" sx={{ bgcolor: '#f3f4f6', color: '#4b5563', fontWeight: 'bold' }} />;
      default: return <Chip label={statut} />;
    }
  };

  const demandesEnAttente = toutesDemandes.filter(d => d.statut === 'EN_ATTENTE');
  const demandesHistorique = toutesDemandes.filter(d => d.statut !== 'EN_ATTENTE');

  const historiqueFiltre = demandesHistorique.filter((d) => {
    const recherche = termeRecherche.toLowerCase();
    const nomPatient = d.patientNom ? d.patientNom.toLowerCase() : '';
    const groupe = d.patientGroupe ? d.patientGroupe.toLowerCase() : '';
    const numeroDemande = d.id ? String(d.id) : '';

    return nomPatient.includes(recherche) || groupe.includes(recherche) || numeroDemande.includes(recherche);
  });

  if (chargement) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 5, gap: 2 }}>
        <CircularProgress size={30} sx={{ color: '#2563eb' }} />
        <Typography color="text.secondary" fontWeight="500">Synchronisation avec le Centre de Transfusion...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 2, mb: 5 }}>
      <Typography variant="h5" color="#111827" fontWeight="800" sx={{ mb: 4, display: 'flex', alignItems: 'center' }}>
        <PriorityHighIcon sx={{ color: '#ef4444', mr: 1.5, fontSize: 32 }} />
        Gestion des Prescriptions Sanguines (CTS)
      </Typography>

      <Paper variant="outlined" sx={{ mb: 4, backgroundColor: '#ffffff', borderRadius: 2 }}>
        <Tabs value={tabIndex} onChange={(e, newIdx) => setTabIndex(newIdx)} indicatorColor="primary" textColor="primary" variant="fullWidth">
          <Tab icon={<AccessTimeIcon />} label={`Urgences à traiter (${demandesEnAttente.length})`} sx={{ fontWeight: 'bold' }} />
          <Tab icon={<HistoryIcon />} label={`Registre de Traçabilité (${demandesHistorique.length})`} sx={{ fontWeight: 'bold' }} />
        </Tabs>
      </Paper>

      {tabIndex === 0 && (
        demandesEnAttente.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 5, textAlign: 'center', backgroundColor: '#f9fafb', borderStyle: 'dashed', borderRadius: 3 }}>
            <Typography variant="h6" color="#374151" fontWeight="bold">🎉 Aucune urgence signalée.</Typography>
            <Typography color="text.secondary" mt={1}>Toutes les demandes des services hospitaliers ont été traitées.</Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
            <Table sx={{ minWidth: 900 }}>
              <TableHead sx={{ backgroundColor: '#f9fafb' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>N°</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Médecin / Service</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Patient Concerné</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Produit Sanguin</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Urgence</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Décision</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {demandesEnAttente.map((demande) => (
                  <TableRow key={demande.id} hover>
                    <TableCell sx={{ fontWeight: '600', color: '#6b7280' }}>#{demande.id}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ bgcolor: '#eff6ff', color: '#2563eb', width: 32, height: 32 }}>
                          <LocalHospitalIcon fontSize="small" />
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="bold" color="#111827">{demande.medecinNom}</Typography>
                          <Typography variant="caption" color="text.secondary">Service: {demande.service}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Typography variant="body2" fontWeight="bold" color="#111827">{demande.patientNom}</Typography>
                      {demande.remarque && (
                        <Tooltip title={demande.remarque} arrow>
                          <Chip icon={<WarningAmberIcon />} label="Note clinique" size="small" variant="outlined" sx={{ mt: 0.5, cursor: 'help', borderColor: '#fcd34d', color: '#d97706' }} />
                        </Tooltip>
                      )}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Typography variant="body2" fontWeight="bold" color="#2563eb">{demande.typeProduit}</Typography>
                        <Typography variant="caption" color="text.secondary" fontWeight="600">{demande.quantitePoches} poche(s)</Typography>
                        <Chip label={demande.patientGroupe} size="small" sx={{ bgcolor: '#fee2e2', color: '#ef4444', fontWeight: 'bold', mt: 0.5, borderRadius: 1.5 }} />
                      </Box>
                    </TableCell>
                    <TableCell sx={{ textAlign: 'center' }}>
                      <Chip label={demande.degreUrgence} size="small" sx={{ backgroundColor: demande.degreUrgence === 'VITALE' ? '#fee2e2' : '#fef3c7', color: demande.degreUrgence === 'VITALE' ? '#b91c1c' : '#b45309', fontWeight: 'bold' }} />
                    </TableCell>
                    <TableCell sx={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                      {utilisateurConnecte.role === 'GESTIONNAIRE' ? (
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                          <Button variant="contained" size="small" startIcon={<AssignmentTurnedInIcon />} onClick={() => gererStatutDemande(demande.id, 'VALIDÉE')} sx={{ textTransform: 'none', fontWeight: 'bold', backgroundColor: '#10b981', '&:hover': { backgroundColor: '#059669' }, borderRadius: 1.5 }}>
                            Valider
                          </Button>
                          <Button variant="contained" size="small" startIcon={<CancelIcon />} onClick={() => gererStatutDemande(demande.id, 'REJETÉE')} sx={{ textTransform: 'none', fontWeight: 'bold', backgroundColor: '#ef4444', '&:hover': { backgroundColor: '#dc2626' }, borderRadius: 1.5 }}>
                            Rejeter
                          </Button>
                        </Box>
                      ) : (
                        <Chip label="Lecture Seule (Audit)" size="small" variant="outlined" sx={{ color: '#6b7280', fontWeight: 'bold' }} />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )
      )}

      {tabIndex === 1 && (
        <Box>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Rechercher par N° de demande, Nom du patient ou Groupe Sanguin (ex: O-)..."
            value={termeRecherche}
            onChange={(e) => setTermeRecherche(e.target.value)}
            sx={{ mb: 3, backgroundColor: '#ffffff', borderRadius: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
          />

          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
            <Table sx={{ minWidth: 900 }}>
              <TableHead sx={{ backgroundColor: '#f9fafb' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>N°</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Prescripteur</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Patient & Groupe</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Produit Sanguin</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Quantité</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Statut Final</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Imprimer Bon</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {historiqueFiltre.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 5, color: 'text.secondary', fontStyle: 'italic' }}>
                      {termeRecherche ? "Aucun document ne correspond à cette recherche." : "Le registre est vide. Aucune décision n'a été prise pour l'instant."}
                    </TableCell>
                  </TableRow>
                ) : (
                  historiqueFiltre.map((demande) => (
                    <TableRow key={demande.id} hover>
                      <TableCell sx={{ fontWeight: '600', color: '#6b7280' }}>#{demande.id}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2" fontWeight="bold" color="#111827">{demande.medecinNom}</Typography>
                        <Typography variant="caption" color="text.secondary">{demande.service}</Typography>
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2" fontWeight="bold" color="#111827">{demande.patientNom}</Typography>
                        <Chip label={demande.patientGroupe} size="small" sx={{ mt: 0.5, bgcolor: '#f3f4f6', color: '#ef4444', fontWeight: 'bold', borderRadius: 1.5 }} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold" color="#2563eb">{demande.typeProduit}</Typography>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center', fontWeight: '500' }}>{demande.quantitePoches} poche(s)</TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        {getBadgeStatut(demande.statut)}
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        {demande.statut !== 'REJETÉE' && (
                          <Button
                            variant="outlined"
                            size="small"
                            color="primary"
                            startIcon={<PictureAsPdfIcon />}
                            onClick={() => genererBonDélivrance(demande)}
                            sx={{ fontWeight: 'bold', borderRadius: 1.5 }}
                          >
                            BON CTS
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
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

export default ValidationDemandes;