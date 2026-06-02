import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, Paper, Avatar,
  InputAdornment, Link, Alert
} from '@mui/material';

// Icônes
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      const response = await fetch('http://localhost:8080/api/utilisateurs/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        setMessage(errorText || "Identifiants incorrects.");
        return;
      }

      const data = await response.json();
      const utilisateurInfos = data.data ? data.data : data;

      // Sauvegarde des sessions
      localStorage.setItem('utilisateur', JSON.stringify(utilisateurInfos));

      if (utilisateurInfos.role === 'MEDECIN') {
        localStorage.setItem('medecinConnecte', JSON.stringify(utilisateurInfos));
      }

      // Redirection intelligente selon le rôle
      if (utilisateurInfos.role === 'MEDECIN') {
        navigate('/patients');
      } else {
        navigate('/tableau-de-bord');
      }

    } catch (error) {
      console.error("Détails de l'erreur :", error);
      setMessage("Erreur fatale : Impossible de contacter le serveur de l'hôpital.");
    }
  };

  return (
    // Le conteneur principal qui centre tout au milieu de l'écran
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#f9fafb', // Fond gris clair moderne
        p: 2
      }}
    >
      {/* La carte flottante centrale */}
      <Paper
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          borderRadius: 4,
          overflow: 'hidden',
          maxWidth: 900,
          width: '100%',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)',
          border: '1px solid #e5e7eb'
        }}
      >
        {/* 🟦 PARTIE GAUCHE : Le Branding */}
        <Box
          sx={{
            flex: 1,
            background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
            color: 'white',
            p: 5,
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center'
          }}
        >
          <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', width: 80, height: 80, mb: 3 }}>
            <LocalHospitalIcon sx={{ fontSize: 40, color: 'white' }} />
          </Avatar>
          <Typography variant="h3" fontWeight="900" gutterBottom>
            BloodLink
          </Typography>
          <Typography variant="subtitle1" sx={{ opacity: 0.9, fontWeight: '500' }}>
            Plateforme numérique de gestion des transfusions sanguines du CHU Hassan II.
          </Typography>
        </Box>

        {/* ⬜ PARTIE DROITE : Le Formulaire */}
        <Box
          sx={{
            flex: 1,
            p: { xs: 4, md: 6 },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            bgcolor: '#ffffff'
          }}
        >
          <Box sx={{ mb: 4 }}>
            <Typography component="h1" variant="h4" fontWeight="800" color="#111827" sx={{ mb: 1 }}>
              Connexion
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Veuillez vous identifier pour accéder à votre espace sécurisé.
            </Typography>
          </Box>

          {/* Alertes d'erreur ou d'information */}
          {message && (
            <Alert
              severity={message.includes('informatique') ? 'info' : 'error'}
              sx={{ width: '100%', mb: 3, borderRadius: 2 }}
            >
              {message}
            </Alert>
          )}

          {/* Formulaire */}
          <Box component="form" onSubmit={handleLogin} sx={{ width: '100%' }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Courriel professionnel"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Mot de passe"
              type="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 1, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />

            {/* Lien Mot de passe oublié (Fonctionnel mode Entreprise) */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 4 }}>
              <Link
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setMessage("Pour des raisons de sécurité, veuillez contacter le service informatique (IT) au poste 1045 pour réinitialiser votre accès.");
                }}
                variant="body2"
                sx={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none', cursor: 'pointer' }}
              >
                Mot de passe oublié ?
              </Link>
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{
                py: 1.5,
                bgcolor: '#2563eb',
                '&:hover': { bgcolor: '#1d4ed8' },
                fontWeight: 'bold',
                textTransform: 'none',
                fontSize: '1.1rem',
                borderRadius: 2,
                boxShadow: 'none',
              }}
            >
              Se Connecter
            </Button>
          </Box>

          {/* Footer (Mentions légales) */}
          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              © {new Date().getFullYear()} CHU Hassan II.<br/>Accès strictement réservé au personnel autorisé.
            </Typography>
          </Box>

        </Box>
      </Paper>
    </Box>
  );
}

export default Login;