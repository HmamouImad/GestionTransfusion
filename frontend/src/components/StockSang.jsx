import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, FormControl, InputLabel, Select, Tabs, Tab, TablePagination, Stack,
  Snackbar, Alert, Avatar
} from '@mui/material';

// Icônes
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

  // 💡 NOUVEAU : État pour gérer les notifications
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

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

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setToast({ ...toast, open: false });
  };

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
        setToast({ open: true, message: 'Nouvelle poche ajoutée au stock avec succès.', severity: 'success' });
        chargerStock();
        handleClose();
      } else {
        setToast({ open: true, message: "Erreur lors de l'ajout de la poche.", severity: 'error' });
      }
    })
    .catch(error => {
      console.error("Erreur API :", error);
      setToast({ open: true, message: "Impossible de contacter le serveur.", severity: 'error' });
    });
  };

  // 💡 NOUVEAU : Styles pastel pour l'expiration
  const getExpirationStyle = (dateExp) => {
    const aujourdHui = new Date();
    const expiration = new Date(dateExp);
    const differenceJours = (expiration - aujourdHui) / (1000 * 3600 * 24);

    if (differenceJours < 0) return { bgcolor: '#fee2e2', color: '#b91c1c', label: 'Périmé' };
    if (differenceJours <= 7) return { bgcolor: '#fef3c7', color: '#d97706', label: 'Bientôt périmé' };
    return { bgcolor: '#d1fae5', color: '#059669', label: 'Valide' };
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
    <Box sx={{ mt: 2, mb: 5 }}>

      {/* En-tête */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar sx={{ bgcolor: '#fee2e2', color: '#ef4444', width: 48, height: 48, mr: 2 }}>
            <InvertColorsIcon />
          </Avatar>
          <Box>
            <Typography variant="h5" color="#111827" fontWeight="800">
              Gestion du Stock de Sang
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Supervision des poches disponibles et contrôle des péremptions.
            </Typography>
          </Box>
        </Box>

        {utilisateurConnecte.role === 'GESTIONNAIRE' && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpen}
            sx={{ fontWeight: 'bold', bgcolor: '#ef4444', '&:hover': { bgcolor: '#dc2626' }, borderRadius: 2 }}
          >
            Nouvelle Poche
          </Button>
        )}
      </Box>

      {/* Onglets */}
      <Paper variant="outlined" sx={{ mb: 4, backgroundColor: '#ffffff', borderRadius: 2 }}>
        <Tabs value={tabValue} onChange={handleTabChange} indicatorColor="primary" textColor="primary" variant="fullWidth">
          <Tab label={`❄️ Frigo Actuel (${poches.filter(p => p.statut === 'EN_STOCK').length})`} sx={{ fontWeight: 'bold' }} />
          <Tab label="🗄️ Historique Complet" sx={{ fontWeight: 'bold' }} />
        </Tabs>
      </Paper>

      {/* Tableau Principal */}
      <Paper variant="outlined" sx={{ borderRadius: 2 }}>
        <TableContainer>
          <Table sx={{ minWidth: 800 }}>
            <TableHead sx={{ backgroundColor: '#f9fafb' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Code-Barres</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Groupe</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Produit Sanguin</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Prélèvement</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563' }}>Expiration</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#4b5563', textAlign: 'center' }}>Statut</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pochesAffichees.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5, color: 'text.secondary', fontStyle: 'italic' }}>
                    {tabValue === 0 ? "Le frigo est actuellement vide. Aucun produit en stock." : "Aucune poche dans l'historique."}
                  </TableCell>
                </TableRow>
              ) : (
                pochesAffichees.map((poche) => {
                  const styleExpiration = getExpirationStyle(poche.dateExpiration);

                  return (
                    <TableRow key={poche.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 'bold', color: '#6b7280' }}>
                        {poche.codeBarre}
                      </TableCell>

                      <TableCell align="center">
                        <Chip
                          label={poche.groupeSanguin}
                          size="small"
                          sx={{
                            backgroundColor: '#fee2e2',
                            color: '#ef4444',
                            fontWeight: 'bold',
                            borderRadius: 1.5,
                            border: '1px solid #fca5a5'
                          }}
                        />
                      </TableCell>

                      <TableCell>
                         <Typography variant="body2" fontWeight="bold" color="#111827">
                            {poche.typeProduit || "❌ Non spécifié"}
                         </Typography>
                      </TableCell>

                      <TableCell sx={{ color: '#374151', fontWeight: '500' }}>
                        {poche.datePrelevement}
                      </TableCell>

                      <TableCell>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                          <Typography variant="body2" fontWeight="bold" sx={{ color: styleExpiration.color }}>
                            {poche.dateExpiration}
                          </Typography>
                          <Chip
                            label={styleExpiration.label}
                            size="small"
                            sx={{ mt: 0.5, bgcolor: styleExpiration.bgcolor, color: styleExpiration.color, fontWeight: 'bold', fontSize: '0.7rem', height: '20px' }}
                          />
                        </Box>
                      </TableCell>

                      <TableCell align="center">
                        <Chip
                          label={poche.statut === 'EN_STOCK' ? 'DISPONIBLE' : poche.statut}
                          size="small"
                          sx={{
                            fontWeight: 'bold',
                            bgcolor: poche.statut === 'EN_STOCK' ? '#eff6ff' : '#f3f4f6',
                            color: poche.statut === 'EN_STOCK' ? '#2563eb' : '#4b5563'
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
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
          labelRowsPerPage="Lignes par page :"
        />
      </Paper>

      {/* Modale d'ajout */}
      <Dialog open={openModal} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: '800', color: '#111827', display: 'flex', alignItems: 'center', pb: 2 }}>
          <AddIcon sx={{ mr: 1, color: '#ef4444' }} />
          Enregistrer un nouveau don
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>

            <TextField
              label="Code-Barres d'identification"
              fullWidth
              variant="outlined"
              value={nouvellePoche.codeBarre}
              onChange={(e) => setNouvellePoche({ ...nouvellePoche, codeBarre: e.target.value })}
              sx={{ '& .MuiOutlinedInput-root': { fontWeight: 'bold', fontFamily: 'monospace' } }}
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
              <FormControl fullWidth variant="outlined">
                <InputLabel>Groupe Sanguin</InputLabel>
                <Select
                  value={nouvellePoche.groupeSanguin}
                  label="Groupe Sanguin"
                  onChange={(e) => setNouvellePoche({ ...nouvellePoche, groupeSanguin: e.target.value })}
                  sx={{ fontWeight: 'bold', color: '#ef4444' }}
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => (<MenuItem key={g} value={g} sx={{ fontWeight: 'bold' }}>{g}</MenuItem>))}
                </Select>
              </FormControl>

              <FormControl fullWidth variant="outlined">
                <InputLabel>Type de Produit</InputLabel>
                <Select
                  value={nouvellePoche.typeProduit}
                  label="Type de Produit"
                  onChange={(e) => setNouvellePoche({ ...nouvellePoche, typeProduit: e.target.value })}
                  sx={{ fontWeight: 'bold' }}
                >
                  {['Sang total', 'Concentré de globules rouges (CGR)', 'Plasma', 'Plaquettes'].map(produit => (<MenuItem key={produit} value={produit}>{produit}</MenuItem>))}
                </Select>
              </FormControl>
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
               <TextField
                 label="Date de prélèvement"
                 type="date"
                 fullWidth
                 InputLabelProps={{ shrink: true }}
                 value={nouvellePoche.datePrelevement}
                 onChange={(e) => setNouvellePoche({ ...nouvellePoche, datePrelevement: e.target.value })}
               />
              <TextField
                label="Date d'expiration"
                fullWidth
                disabled
                value={calculerDateExpiration(nouvellePoche.datePrelevement, nouvellePoche.typeProduit)}
                InputProps={{
                  startAdornment: <CalendarMonthIcon sx={{ mr: 1, color: '#ef4444' }} />,
                  sx: { fontWeight: 'bold', bgcolor: '#f9fafb' }
                }}
                helperText="Calculée automatiquement selon le produit"
              />
            </Stack>

          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, bgcolor: '#f9fafb' }}>
          <Button onClick={handleClose} color="inherit" sx={{ fontWeight: 'bold' }}>Annuler</Button>
          <Button onClick={handleAjouterPoche} variant="contained" disabled={!nouvellePoche.codeBarre} sx={{ bgcolor: '#ef4444', '&:hover': { bgcolor: '#dc2626' }, fontWeight: 'bold', px: 3 }}>
            Ajouter au stock
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar open={toast.open} autoHideDuration={4000} onClose={handleCloseToast} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%', fontWeight: 'bold', borderRadius: 2 }}>
          {toast.message}
        </Alert>
      </Snackbar>

    </Box>
  );
}

export default StockSang;