import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, FormControl, InputLabel, Select, Tabs, Tab, TablePagination, Stack
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import InvertColorsIcon from '@mui/icons-material/InvertColors';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';

function StockSang() {
  const [poches, setPoches] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  const [page, setPage] = useState(0);
  const [lignesParPage, setLignesParPage] = useState(5);

  const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateur')) || {};

  const [nouvellePoche, setNouvellePoche] = useState({
    codeBarre: '',
    groupeSanguin: 'O+',
    typeProduit: 'Concentré de globules rouges (CGR)',
    datePrelevement: new Date().toISOString().split('T')[0],
  });

  const chargerStock = () => {
    fetch('http://localhost:8080/api/poches')
      .then(response => {
        if (!response.ok) throw new Error("Erreur de récupération");
        return response.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
            data.sort((a, b) => new Date(a.dateExpiration) - new Date(b.dateExpiration));
            setPoches(data);
        }
      })
      .catch(error => console.error("Erreur API :", error));
  };

  useEffect(() => {
    chargerStock();
  }, []);

  const handleOpen = () => {
    const randomCode = 'PCH-' + Math.floor(Math.random() * 1000000);
    setNouvellePoche({
      ...nouvellePoche,
      codeBarre: randomCode,
      datePrelevement: new Date().toISOString().split('T')[0]
    });
    setOpenModal(true);
  };

  const handleClose = () => setOpenModal(false);

  const calculerDateExpiration = (datePrelevement, typeProduit) => {
    if (!datePrelevement || !typeProduit) return "";
    const date = new Date(datePrelevement);
    switch (typeProduit) {
      case 'Concentré de globules rouges (CGR)': date.setDate(date.getDate() + 42); break;
      case 'Plaquettes': date.setDate(date.getDate() + 5); break;
      case 'Plasma': date.setFullYear(date.getFullYear() + 1); break;
      case 'Sang total':
      default: date.setDate(date.getDate() + 35); break;
    }
    return date.toISOString().split('T')[0];
  };

  const handleAjouterPoche = (e) => {
    e.preventDefault();
    const dateExpFormatee = calculerDateExpiration(nouvellePoche.datePrelevement, nouvellePoche.typeProduit);

    const pocheAEnvoyer = {
        ...nouvellePoche,
        dateExpiration: dateExpFormatee,
        statut: 'EN_STOCK'
    };

    fetch('http://localhost:8080/api/poches/ajouter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pocheAEnvoyer)
    })
    .then(response => {
      if (response.ok) {
        chargerStock();
        handleClose();
      } else {
        alert("❌ Erreur lors de l'ajout de la poche.");
      }
    })
    .catch(error => console.error("Erreur API :", error));
  };

  const getColorExpiration = (dateExp) => {
    const aujourdHui = new Date();
    const expiration = new Date(dateExp);
    const differenceJours = (expiration - aujourdHui) / (1000 * 3600 * 24);

    if (differenceJours < 0) return 'error';
    if (differenceJours <= 7) return 'warning';
    return 'success';
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setPage(0);
  };

  const handleChangePage = (event, nouvellePage) => setPage(nouvellePage);
  const handleChangeLignesParPage = (event) => {
    setLignesParPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const pochesFiltrees = tabValue === 0
    ? poches.filter(poche => poche.statut === 'EN_STOCK')
    : poches;

  const pochesAffichees = pochesFiltrees.slice(page * lignesParPage, page * lignesParPage + lignesParPage);

  return (
    <Box sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" color="#2c3e50" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center' }}>
          <InvertColorsIcon sx={{ color: '#c0392b', mr: 1, fontSize: 30 }} />
          Gestion du Stock de Sang
        </Typography>

        {utilisateurConnecte.role === 'GESTIONNAIRE' && (
          <Button
            variant="contained"
            color="error"
            startIcon={<AddIcon />}
            onClick={handleOpen}
            sx={{ fontWeight: 'bold' }}
          >
            Nouvelle Poche
          </Button>
        )}
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} textColor="primary" indicatorColor="primary">
          <Tab label="❄️ Frigo Actuel (En Stock)" sx={{ fontWeight: 'bold' }} />
          <Tab label="🗄️ Historique Complet" sx={{ fontWeight: 'bold' }} />
        </Tabs>
      </Box>

      <Paper elevation={3}>
        <TableContainer>
          <Table sx={{ minWidth: 800 }}>
            <TableHead sx={{ backgroundColor: '#ecf0f1' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Code-Barres</TableCell>
                <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Groupe Sanguin</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Type de Produit</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Date Prélèvement</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Date Expiration</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Statut</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pochesAffichees.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                    {tabValue === 0 ? "Le frigo est actuellement vide." : "Aucune poche dans l'historique."}
                  </TableCell>
                </TableRow>
              ) : (
                pochesAffichees.map((poche) => (
                  <TableRow key={poche.id} hover>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 'bold', fontSize: '1.1rem' }}>
                      {poche.codeBarre}
                    </TableCell>

                    {/* NOUVEAU DESIGN : Un beau badge rouge pour le groupe sanguin */}
                    <TableCell align="center">
                      <Chip
                        icon={<BloodtypeIcon style={{ color: 'white' }} />}
                        label={poche.groupeSanguin}
                        sx={{
                          backgroundColor: '#e74c3c',
                          color: 'white',
                          fontWeight: '900',
                          fontSize: '1rem',
                          borderRadius: '8px',
                          boxShadow: '0 2px 5px rgba(231, 76, 60, 0.4)'
                        }}
                      />
                    </TableCell>

                    <TableCell>
                       <Typography variant="body2" fontWeight="bold" color={poche.typeProduit ? "#2c3e50" : "textSecondary"}>
                          {poche.typeProduit || "❌ Donnée manquante (Voir BDD)"}
                       </Typography>
                    </TableCell>

                    <TableCell fontWeight="bold">{poche.datePrelevement}</TableCell>

                    <TableCell>
                      <Chip
                          label={poche.dateExpiration}
                          color={getColorExpiration(poche.dateExpiration)}
                          size="small"
                          sx={{ fontWeight: 'bold', borderRadius: '4px' }}
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={poche.statut === 'EN_STOCK' ? 'DISPONIBLE' : poche.statut}
                        color={poche.statut === 'EN_STOCK' ? 'primary' : 'default'}
                        size="small"
                        sx={{ fontWeight: 'bold' }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={pochesFiltrees.length}
          rowsPerPage={lignesParPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeLignesParPage}
          labelRowsPerPage="Poches par page :"
        />
      </Paper>

      <Dialog open={openModal} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold', color: '#c0392b', display: 'flex', alignItems: 'center' }}>
          <AddIcon sx={{ mr: 1 }} /> Ajouter un don au stock
        </DialogTitle>
        <DialogContent dividers>
          <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
            <TextField label="Code-Barres de la poche" fullWidth variant="outlined" value={nouvellePoche.codeBarre} onChange={(e) => setNouvellePoche({ ...nouvellePoche, codeBarre: e.target.value })} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <FormControl fullWidth>
                <InputLabel>Groupe Sanguin</InputLabel>
                <Select value={nouvellePoche.groupeSanguin} label="Groupe Sanguin" onChange={(e) => setNouvellePoche({ ...nouvellePoche, groupeSanguin: e.target.value })} sx={{ fontWeight: 'bold', color: '#c0392b' }}>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => (<MenuItem key={g} value={g}>{g}</MenuItem>))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Type de Produit</InputLabel>
                <Select value={nouvellePoche.typeProduit} label="Type de Produit" onChange={(e) => setNouvellePoche({ ...nouvellePoche, typeProduit: e.target.value })} sx={{ fontWeight: 'bold' }}>
                  {['Sang total', 'Concentré de globules rouges (CGR)', 'Plasma', 'Plaquettes'].map(produit => (<MenuItem key={produit} value={produit}>{produit}</MenuItem>))}
                </Select>
              </FormControl>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
               <TextField label="Date du prélèvement" type="date" fullWidth InputLabelProps={{ shrink: true }} value={nouvellePoche.datePrelevement} onChange={(e) => setNouvellePoche({ ...nouvellePoche, datePrelevement: e.target.value })} />
              <TextField label="Expiration (Calcul Automatique)" fullWidth disabled value={calculerDateExpiration(nouvellePoche.datePrelevement, nouvellePoche.typeProduit)} InputProps={{ startAdornment: <CalendarMonthIcon color="action" sx={{ mr: 1 }} />, sx: { fontWeight: 'bold', color: 'error.main' } }} />
            </Stack>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} color="inherit">Annuler</Button>
          <Button onClick={handleAjouterPoche} variant="contained" color="error" disabled={!nouvellePoche.codeBarre}>Enregistrer la poche</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default StockSang;