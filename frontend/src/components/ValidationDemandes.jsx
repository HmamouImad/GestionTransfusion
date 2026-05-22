import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Button, Chip, CircularProgress, Tooltip, Tabs, Tab, IconButton
} from '@mui/material';

// 📦 Import des icônes
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import CancelIcon from '@mui/icons-material/Cancel';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import HistoryIcon from '@mui/icons-material/History';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'; // 💡 Icône PDF

// 📄 Imports pour le PDF
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function ValidationDemandes() {
  const [toutesDemandes, setToutesDemandes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [tabIndex, setTabIndex] = useState(0);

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
        alert(`🎯 Décision enregistrée : Demande #${id} ${nouveauStatut}`);
      } else {
        const errorText = await response.text();
        alert(`❌ Impossible de valider :\nLe serveur Java a répondu : ${errorText || "Erreur interne"}`);
      }
    })
    .catch(error => {
      console.error("Erreur lors de la mise à jour :", error);
      alert("❌ Erreur de communication avec le serveur.");
    });
  };

  // 📄 FONCTION PDF POUR LE GESTIONNAIRE (Bon de Délivrance Sanguine)
  const genererBonDélivrance = (demande) => {
    const doc = new jsPDF();
    const dateGeneration = new Date().toLocaleString();

    // En-tête officiel du CTS
    doc.setFontSize(18);
    doc.setTextColor(192, 57, 43);
    doc.text("CHU HASSAN II - FÈS", 105, 20, { align: 'center' });

    doc.setFontSize(14);
    doc.setTextColor(41, 128, 185);
    doc.text("CENTRE DE TRANSFUSION SANGUINE (CTS)", 105, 30, { align: 'center' });

    doc.setFontSize(16);
    doc.setTextColor(44, 62, 80);
    doc.setFont(undefined, 'bold');
    doc.text("BON DE DÉLIVRANCE & TRANSFUSION SANGUINE", 105, 45, { align: 'center' });
    doc.setFont(undefined, 'normal');

    // Informations Patient & Poche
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
      headStyles: { fillColor: [44, 62, 80] },
      styles: { fontSize: 11, cellPadding: 5 }
    });

    // Bloc de Signatures
    const finalY = doc.lastAutoTable.finalY + 20;

    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(`Édité le : ${dateGeneration}`, 20, finalY);

    // Cadres de signature
    doc.rect(20, finalY + 10, 75, 40);
    doc.text("Cachet et Signature du CTS :", 25, finalY + 17);

    doc.rect(115, finalY + 10, 75, 40);
    doc.text("Signature Réceptionnaire (Service) :", 120, finalY + 17);

    // Pied de page légal
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text("Ce document doit impérativement accompagner la poche de sang et être retourné au CTS après la transfusion.", 105, 280, { align: 'center' });

    // Téléchargement
    doc.save(`Bon_Délivrance_CTS_${demande.id}_${demande.patientNom.replace(/\s+/g, '_')}.pdf`);
  };

  const getBadgeStatut = (statut) => {
    switch(statut) {
      case 'EN_ATTENTE': return <Chip label="En attente" sx={{ bgcolor: '#fff3e0', color: '#f39c12', fontWeight: 'bold' }} />;
      case 'VALIDÉE': return <Chip label="Validée (Envoi en cours)" sx={{ bgcolor: '#e8f5e9', color: '#2ecc71', fontWeight: 'bold' }} />;
      case 'REJETÉE': return <Chip label="Rejetée (Stock / Erreur)" color="error" sx={{ fontWeight: 'bold' }} />;
      case 'TRANSFUSÉE': return <Chip label="Transfusion Terminée" sx={{ bgcolor: '#f5f6fa', color: '#7f8c8d', fontWeight: 'bold' }} />;
      default: return <Chip label={statut} />;
    }
  };

  const demandesEnAttente = toutesDemandes.filter(d => d.statut === 'EN_ATTENTE');
  const demandesHistorique = toutesDemandes.filter(d => d.statut !== 'EN_ATTENTE');

  if (chargement) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 5, gap: 2 }}>
        <CircularProgress size={30} color="error" />
        <Typography>Chargement des données du Centre de Transfusion...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 2, mb: 5 }}>
      <Typography variant="h5" color="#2c3e50" fontWeight="bold" sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
        <PriorityHighIcon sx={{ color: '#e74c3c', mr: 1, fontSize: 30 }} />
        Gestion des Prescriptions Sanguines (CTS)
      </Typography>

      <Paper elevation={1} sx={{ mb: 4, backgroundColor: '#ffffff', borderRadius: 2 }}>
        <Tabs value={tabIndex} onChange={(e, newIdx) => setTabIndex(newIdx)} indicatorColor="error" textColor="inherit" variant="fullWidth">
          <Tab icon={<AccessTimeIcon />} label={`Urgences à traiter (${demandesEnAttente.length})`} sx={{ fontWeight: 'bold', color: tabIndex === 0 ? '#e74c3c' : 'text.secondary' }} />
          <Tab icon={<HistoryIcon />} label={`Registre de Traçabilité (${demandesHistorique.length})`} sx={{ fontWeight: 'bold', color: tabIndex === 1 ? '#e74c3c' : 'text.secondary' }} />
        </Tabs>
      </Paper>

      {/* 🔴 ONGLET 1 : LES URGENCES (inchangé) */}
      {tabIndex === 0 && (
        demandesEnAttente.length === 0 ? (
          <Paper elevation={1} sx={{ p: 4, textAlign: 'center', backgroundColor: '#f8f9fa', border: '1px dashed #bdc3c7' }}>
            <Typography variant="h6" color="textSecondary">🎉 Aucune urgence signalée.</Typography>
            <Typography color="textSecondary">Toutes les demandes des hôpitaux régionaux ont été traitées.</Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} elevation={4} sx={{ borderLeft: '5px solid #e74c3c' }}>
            <Table sx={{ minWidth: 900 }}>
              <TableHead sx={{ backgroundColor: '#fdf2e9' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>N°</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Médecin / Service</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Patient Concerné</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Produit Sanguin</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Urgence</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Décision</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {demandesEnAttente.map((demande) => (
                  <TableRow key={demande.id} hover>
                    <TableCell>#{demande.id}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocalHospitalIcon sx={{ color: '#2980b9', fontSize: 18 }} />
                        <Box>
                          <Typography variant="body2" fontWeight="bold" color="#2c3e50">{demande.medecinNom}</Typography>
                          <Typography variant="caption" color="textSecondary">Service: {demande.service}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Typography variant="body2" fontWeight="bold">{demande.patientNom}</Typography>
                      {demande.remarque && (
                        <Tooltip title={demande.remarque} arrow>
                          <Chip icon={<WarningAmberIcon />} label="Note" size="small" variant="outlined" sx={{ mt: 0.5, cursor: 'help' }} />
                        </Tooltip>
                      )}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Typography variant="body2" fontWeight="bold" color="#34495e">{demande.typeProduit} ({demande.quantitePoches} poche(s))</Typography>
                        <Chip label={demande.patientGroupe} size="small" color="error" sx={{ fontWeight: 'bold', mt: 0.5 }} />
                      </Box>
                    </TableCell>
                    <TableCell sx={{ textAlign: 'center' }}>
                      <Chip label={demande.degreUrgence} size="small" sx={{ backgroundColor: demande.degreUrgence === 'VITALE' ? '#ffebee' : '#fff3e0', color: demande.degreUrgence === 'VITALE' ? '#c62828' : '#ef6c00', fontWeight: 'bold' }} />
                    </TableCell>
                    <TableCell sx={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                      {utilisateurConnecte.role === 'GESTIONNAIRE' ? (
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                          <Button variant="contained" size="small" startIcon={<AssignmentTurnedInIcon />} onClick={() => gererStatutDemande(demande.id, 'VALIDÉE')} sx={{ textTransform: 'none', fontWeight: 'bold', backgroundColor: '#27ae60' }}>Valider</Button>
                          <Button variant="contained" size="small" startIcon={<CancelIcon />} onClick={() => gererStatutDemande(demande.id, 'REJETÉE')} sx={{ textTransform: 'none', fontWeight: 'bold', backgroundColor: '#c0392b' }}>Rejeter</Button>
                        </Box>
                      ) : (
                        <Chip label="Lecture Seule (Audit)" size="small" sx={{ backgroundColor: '#ecf0f1', color: '#7f8c8d', fontWeight: 'bold' }} />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )
      )}

      {/* 🗄️ ONGLET 2 : LE REGISTRE DE TRAÇABILITÉ (Avec le bouton PDF !) */}
      {tabIndex === 1 && (
        <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 2 }}>
          <Table sx={{ minWidth: 900 }}>
            <TableHead sx={{ backgroundColor: '#f1f2f6' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>N°</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Prescripteur</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Patient & Groupe</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Produit Sanguin</TableCell>
                <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Quantité</TableCell>
                <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Statut Final</TableCell>
                {/* 💡 Nouvelle colonne ajoutée */}
                <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Imprimer Bon</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {demandesHistorique.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 5, color: 'text.secondary', fontStyle: 'italic' }}>
                    Le registre est vide. Aucune décision n'a été prise pour l'instant.
                  </TableCell>
                </TableRow>
              ) : (
                demandesHistorique.map((demande) => (
                  <TableRow key={demande.id} hover>
                    <TableCell>#{demande.id}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Typography variant="body2" fontWeight="bold">{demande.medecinNom}</Typography>
                      <Typography variant="caption" color="textSecondary">{demande.service}</Typography>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Typography variant="body2" fontWeight="bold">{demande.patientNom}</Typography>
                      <Typography variant="caption" color="error" fontWeight="bold">Groupe: {demande.patientGroupe}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold" color="#34495e">{demande.typeProduit}</Typography>
                    </TableCell>
                    <TableCell sx={{ textAlign: 'center' }}>{demande.quantitePoches} poche(s)</TableCell>
                    <TableCell sx={{ textAlign: 'center' }}>
                      {getBadgeStatut(demande.statut)}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'center' }}>
                      {/* 💡 Le bouton PDF pour imprimer le Bon de Délivrance */}
                      {demande.statut !== 'REJETÉE' && (
                        <Button
                          variant="outlined"
                          size="small"
                          color="primary"
                          startIcon={<PictureAsPdfIcon />}
                          onClick={() => genererBonDélivrance(demande)}
                          sx={{ fontWeight: 'bold' }}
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
      )}

    </Box>
  );
}

export default ValidationDemandes;