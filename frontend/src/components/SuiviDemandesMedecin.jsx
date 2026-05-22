import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Button } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';

// Les imports pour le PDF
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function SuiviDemandesMedecin() {
  const [demandes, setDemandes] = useState([]);

  // On récupère l'ID du médecin connecté pour filtrer ses propres demandes
  const medecinInfos = JSON.parse(localStorage.getItem('utilisateur')) || {};

  useEffect(() => {
    // On interroge le serveur Spring Boot pour avoir les vraies demandes
    fetch('http://localhost:8080/api/transfusions')
      .then(response => {
        if (!response.ok) throw new Error("Erreur serveur");
        return response.json();
      })
      .then(data => {
        // 🛡️ Le bouclier de sécurité
        if (Array.isArray(data)) {
          // On filtre la liste pour ne garder que les demandes de CE médecin
          const mesDemandes = data.filter(d => d.medecin && d.medecin.id === medecinInfos.id);

          // On trie pour avoir les plus récentes en haut
          mesDemandes.sort((a, b) => b.id - a.id);

          setDemandes(mesDemandes);
        }
      })
      .catch(error => {
        console.error("Erreur de récupération des demandes :", error);
        setDemandes([]);
      });
  }, [medecinInfos.id]);

  // Petite fonction magique pour colorer les badges dynamiquement
  const getStatutColor = (statut) => {
    if (!statut) return 'default';
    const s = statut.toUpperCase();
    if (s.includes('ATTENTE')) return 'warning';
    if (s.includes('VALID')) return 'success';
    if (s.includes('REJET') || s.includes('ANNUL')) return 'error';
    return 'info';
  };

  // FONCTION DE GÉNÉRATION DU DOCUMENT OFFICIEL
  const genererFichePDF = (d) => {
    const doc = new jsPDF();

    // En-tête du CHU
    doc.setFontSize(18);
    doc.setTextColor(41, 128, 185); // Bleu médical
    doc.text("CHU - CENTRE DE TRANSFUSION SANGUINE", 105, 20, { align: "center" });

    doc.setFontSize(12);
    doc.setTextColor(127, 140, 141);
    doc.text(`Document généré le : ${new Date().toLocaleDateString()}`, 105, 28, { align: "center" });

    // Ligne de séparation
    doc.setLineWidth(0.5);
    doc.line(15, 33, 195, 33);

    // Titre du document
    doc.setFontSize(14);
    doc.setTextColor(44, 62, 80);
    doc.setFont("helvetica", "bold");
    doc.text("FICHE DE DEMANDE DE TRANSFUSION", 15, 45);

    // Préparation des données sécurisées (au cas où le patient serait null)
    const nomCompletPatient = d.patient ? `${d.patient.nom} ${d.patient.prenom}` : 'Patient Inconnu';
    const groupeSanguin = d.patient ? d.patient.groupeSanguin : 'Non spécifié';

    // 💡 CORRECTION TECHNIQUE ICI : Utilisation directe de la fonction autoTable(doc, { ... })
    autoTable(doc, {
      startY: 52,
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185], textColor: [255, 255, 255], fontStyle: 'bold' },
      bodyStyles: { textColor: [44, 62, 80] },
      head: [['Champs', 'Détails des informations']],
      body: [
        ['N° de la Demande', `REF-${d.id}`],
        ['Médecin Demandeur', medecinInfos.nom || 'Dr. Inconnu'],
        ['Nom du Patient', nomCompletPatient],
        ['Groupe Sanguin Requis', groupeSanguin],
        ['Degré d\'Urgence', d.degreBesoin || 'Non spécifié'],
        ['Statut Actuel', d.statut || 'En attente']
      ],
    });

    // Zone de signature
    const finalY = doc.lastAutoTable.finalY + 30;
    doc.setFontSize(11);
    doc.setFont("helvetica", "italic");
    doc.text("Signature et Cachet du Médecin :", 130, finalY);

    // Téléchargement automatique
    doc.save(`Demande_${d.id}_${nomCompletPatient.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <Box sx={{ mt: 2, mb: 4 }}>
      <Typography variant="h6" color="#34495e" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
        <InfoIcon sx={{ color: '#3498db', mr: 1 }} />
        Suivi de mes demandes de transfusion en cours
      </Typography>

      <TableContainer component={Paper} elevation={2}>
        <Table size="small">
          <TableHead sx={{ backgroundColor: '#f4f6f7' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>N°</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Patient</TableCell>
              <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Groupe</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Urgence</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Statut de la demande</TableCell>
              <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {demandes.length > 0 ? (
              demandes.map((d) => (
                <TableRow key={d.id} hover>
                  <TableCell><b>#{d.id}</b></TableCell>
                  <TableCell>
                    {d.patient ? `${d.patient.nom} ${d.patient.prenom}` : 'Patient Inconnu'}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#e74c3c', textAlign: 'center' }}>
                    {d.patient ? d.patient.groupeSanguin : '-'}
                  </TableCell>
                  <TableCell>
                    <Chip label={d.degreBesoin || 'Non spécifié'} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={d.statut || 'En attente'}
                      color={getStatutColor(d.statut || 'En attente')}
                      size="small"
                      sx={{ fontWeight: 'bold' }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Button
                      variant="contained"
                      color="primary"
                      size="small"
                      startIcon={<PictureAsPdfIcon />}
                      onClick={() => genererFichePDF(d)}
                      sx={{ fontWeight: 'bold', textTransform: 'none', boxShadow: 1 }}
                    >
                      PDF
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: '#7f8c8d', fontStyle: 'italic' }}>
                  Vous n'avez aucune demande de transfusion en cours pour le moment.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default SuiviDemandesMedecin;