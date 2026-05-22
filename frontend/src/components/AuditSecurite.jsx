import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';
import SecurityIcon from '@mui/icons-material/Security';

function AuditSecurite() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    // On appelle l'API qu'on vient de créer dans Spring Boot
    fetch('http://localhost:8080/api/logs')
      .then(res => {
        if (!res.ok) throw new Error("Erreur serveur logs");
        return res.json();
      })
      .then(data => setLogs(data))
      .catch(err => console.error("Erreur API Logs:", err));
  }, []);

  // Une petite fonction pour rendre la date MySQL lisible pour un humain
  const formaterDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  return (
    <Box sx={{ mt: 4, mb: 5 }}>
      <Typography variant="h5" color="#c0392b" fontWeight="bold" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
        <SecurityIcon fontSize="large" /> Audit de Sécurité & Traçabilité
      </Typography>

      {/* Un tableau avec un scroll interne pour ne pas casser la page s'il y a 1000 logs */}
      <TableContainer component={Paper} elevation={4} sx={{ maxHeight: 400, borderRadius: '10px' }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#fceaea', color: '#c0392b' }}>Date & Heure</TableCell>
              <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#fceaea', color: '#c0392b' }}>Auteur (Email)</TableCell>
              <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#fceaea', color: '#c0392b' }}>Type d'Action</TableCell>
              <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#fceaea', color: '#c0392b' }}>Détails de l'Opération</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  Aucun événement de sécurité n'a été enregistré pour le moment.
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log.id} hover>
                  <TableCell sx={{ color: '#7f8c8d', fontSize: '0.9em' }}>{formaterDate(log.dateAction)}</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#2c3e50' }}>{log.utilisateurEmail}</TableCell>
                  <TableCell>
                    <Chip
                      label={log.action}
                      size="small"
                      color={
                        log.action.includes('CRÉATION') ? 'success' :
                        log.action.includes('BLOCAGE') ? 'error' :
                        'primary'
                      }
                      sx={{ fontWeight: 'bold', letterSpacing: '0.5px' }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.95em' }}>{log.description}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default AuditSecurite;