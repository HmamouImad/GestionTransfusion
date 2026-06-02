import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, Typography, Paper, Avatar } from '@mui/material';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Icônes
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InsightsIcon from '@mui/icons-material/Insights';

const couleursGroupes = {
  'A+': '#ef4444', 'O+': '#dc2626', 'B+': '#f97316', 'O-': '#f59e0b',
  'AB+': '#8b5cf6', 'A-': '#3b82f6', 'B-': '#06b6d4', 'AB-': '#10b981'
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
          setStockParGroupe(Object.keys(compteurs).map(g => ({ name: g, value: compteurs[g], color: couleursGroupes[g] || '#9ca3af' })));
        }
      });

    // 2. Récupération des données de transfusion
    fetch('http://localhost:8080/api/transfusions')
      .then(res => res.json())
      .then(transfusions => {
        if (Array.isArray(transfusions)) {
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

  // Configuration personnalisée des Tooltips (infobulles au survol)
  const customTooltipStyle = {
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    fontWeight: 'bold',
    color: '#111827'
  };

  return (
    <Box sx={{ flexGrow: 1, mt: 1, mb: 5 }}>

      {/* 💡 En-tête moderne */}
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center' }}>
        <InsightsIcon sx={{ fontSize: 32, color: '#2563eb', mr: 2 }} />
        <Box>
          <Typography variant="h5" fontWeight="800" color="#111827">
            Centre de Commandement
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Analyse en temps réel de l'activité du Centre de Transfusion Sanguine.
          </Typography>
        </Box>
      </Box>

      {/* Les 3 cartes (KPI) - Style ultra-moderne (Flat) */}
      <Grid container spacing={3} mb={4}>
        {[
            { title: 'Stock Disponible', val: totalPoches, icon: <BloodtypeIcon/>, color: '#ef4444', bg: '#fee2e2' },
            { title: 'Transfusions Validées', val: totalTransfusions, icon: <CheckCircleIcon/>, color: '#10b981', bg: '#d1fae5' },
            { title: 'Services Solliciteurs', val: servicesActifs, icon: <LocalHospitalIcon/>, color: '#3b82f6', bg: '#dbeafe' }
        ].map((card, i) => (
            <Grid item xs={12} md={4} key={i}>
                <Card variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                            <Typography color="text.secondary" variant="subtitle2" fontWeight="600" textTransform="uppercase" letterSpacing={1}>
                              {card.title}
                            </Typography>
                            <Typography variant="h3" fontWeight="900" sx={{ mt: 1, color: '#111827' }}>
                              {card.val}
                            </Typography>
                        </Box>
                        <Avatar sx={{ bgcolor: card.bg, color: card.color, width: 64, height: 64, borderRadius: 2 }}>
                            {React.cloneElement(card.icon, { sx: { fontSize: 35 } })}
                        </Avatar>
                    </Box>
                </Card>
            </Grid>
        ))}
      </Grid>

      {/* Les Graphiques avec Recharts */}
      <Grid container spacing={3}>

        {/* Graphique 1 : Le "Donut" (Anneau) */}
        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 3, height: 400, display: 'flex', flexDirection: 'column', borderRadius: 3 }}>
            <Typography variant="h6" fontWeight="bold" color="#111827" mb={1}>
              Disponibilité par Groupe
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Volume de poches de sang prêtes à l'emploi.
            </Typography>
            <Box sx={{ flexGrow: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stockParGroupe}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={70} // 💡 C'est ça qui crée le "trou" au milieu
                    outerRadius={110}
                    paddingAngle={4} // 💡 Espace élégant entre les parts
                    animationDuration={1500}
                  >
                    {stockParGroupe.map((e, i) => <Cell key={i} fill={e.color}/>)}
                  </Pie>
                  <Tooltip contentStyle={customTooltipStyle} itemStyle={{ fontWeight: 'bold' }} />
                  <Legend verticalAlign="bottom" iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Graphique 2 : Histogramme (Barres arrondies) */}
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 3, height: 400, display: 'flex', flexDirection: 'column', borderRadius: 3 }}>
            <Typography variant="h6" fontWeight="bold" color="#111827" mb={1}>
              Activité par Service
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Répartition des demandes de transfusion validées.
            </Typography>
            <Box sx={{ flexGrow: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={demandesParService} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  {/* 💡 Lignes de fond très discrètes (uniquement horizontales) */}
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />

                  <XAxis
                    dataKey="service"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6b7280', fontSize: 13, fontWeight: '500' }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6b7280', fontSize: 13, fontWeight: '500' }}
                  />

                  <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={customTooltipStyle} />

                  <Bar
                    dataKey="transfusions"
                    fill="#3b82f6"
                    barSize={45}
                    radius={[6, 6, 0, 0]} // 💡 Bords arrondis en haut des barres
                    animationDuration={1500}
                  />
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