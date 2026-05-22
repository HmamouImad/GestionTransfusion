import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, CardContent, Typography, Paper } from '@mui/material';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const couleursGroupes = {
  'A+': '#e74c3c', 'O+': '#c0392b', 'B+': '#d35400', 'O-': '#e67e22',
  'AB+': '#f39c12', 'A-': '#8e44ad', 'B-': '#2980b9', 'AB-': '#2c3e50'
};

function StatistiquesGlobales() {
  const [stockParGroupe, setStockParGroupe] = useState([]);
  const [demandesParService, setDemandesParService] = useState([]);
  const [totalPoches, setTotalPoches] = useState(0);
  const [totalTransfusions, setTotalTransfusions] = useState(0);
  const [servicesActifs, setServicesActifs] = useState(0);

  useEffect(() => {
    // 1. Récupération des données du stock
    fetch('http://localhost:8080/api/poches')
      .then(res => res.json())
      .then(poches => {
        if (Array.isArray(poches)) {
          const pochesDispo = poches.filter(p => p.statut === 'EN_STOCK');
          setTotalPoches(pochesDispo.length);
          const compteurs = {};
          pochesDispo.forEach(p => { if (p.groupeSanguin) compteurs[p.groupeSanguin] = (compteurs[p.groupeSanguin] || 0) + 1; });
          setStockParGroupe(Object.keys(compteurs).map(g => ({ name: g, value: compteurs[g], color: couleursGroupes[g] || '#95a5a6' })));
        }
      });

    // 2. Récupération des données de transfusion
    fetch('http://localhost:8080/api/transfusions')
      .then(res => res.json())
      .then(transfusions => {
        if (Array.isArray(transfusions)) {
          // CORRECTION MÉTIER : On inclut les poches VALIDÉES et TRANSFUSÉES
          const valides = transfusions.filter(t => t.statut === 'VALIDÉE' || t.statut === 'TRANSFUSÉE');
          setTotalTransfusions(valides.length);

          const compteursService = {};
          valides.forEach(t => {
            const s = t.service || 'Inconnu';
            compteursService[s] = (compteursService[s] || 0) + 1;
          });

          setServicesActifs(Object.keys(compteursService).length);
          setDemandesParService(Object.keys(compteursService).map(s => ({ service: s, transfusions: compteursService[s] })));
        }
      });
  }, []);

  return (
    <Box sx={{ flexGrow: 1, mt: 1 }}>

      {/* Les 3 cartes (KPI) */}
      <Grid container spacing={2} mb={4}>
        {[
            { title: 'Total Poches', val: totalPoches, icon: <BloodtypeIcon/>, color: '#e67e22', bg: '#fff3e0' },
            { title: 'Transfusions', val: totalTransfusions, icon: <CheckCircleIcon/>, color: '#2ecc71', bg: '#e8f5e9' },
            { title: 'Services Actifs', val: servicesActifs, icon: <LocalHospitalIcon/>, color: '#3498db', bg: '#e3f2fd' }
        ].map((card, i) => (
            <Grid item xs={12} md={4} key={i}>
                <Card sx={{ bgcolor: card.bg, borderLeft: `5px solid ${card.color}`, height: '100%' }}>
                    <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                        {React.cloneElement(card.icon, { sx: { fontSize: 40, color: card.color, mr: 2 } })}
                        <Box>
                            <Typography color="textSecondary" variant="caption" sx={{ textTransform: 'uppercase' }}>{card.title}</Typography>
                            <Typography variant="h5" fontWeight="bold">{card.val}</Typography>
                        </Box>
                    </CardContent>
                </Card>
            </Grid>
        ))}
      </Grid>

      {/* Les Graphiques */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 350, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" fontWeight="bold" align="center" mb={2}>Répartition du Stock</Typography>
            <Box sx={{ flexGrow: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stockParGroupe} dataKey="value" nameKey="name" outerRadius={80} label>
                    {stockParGroupe.map((e, i) => <Cell key={i} fill={e.color}/>)}
                  </Pie>
                  <Tooltip/>
                  <Legend verticalAlign="bottom"/>
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 350, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" fontWeight="bold" align="center" mb={2}>Transfusions par Service</Typography>
            <Box sx={{ flexGrow: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={demandesParService} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3"/>
                  <XAxis dataKey="service" tick={{fontSize: 12}} />
                  <YAxis tick={{fontSize: 12}} />
                  <Tooltip/>
                  <Bar dataKey="transfusions" fill="#3498db" barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>

    </Box>
  );
}

export default StatistiquesGlobales;