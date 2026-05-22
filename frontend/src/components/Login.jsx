import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Box, Typography, TextField, Button, Paper, Avatar } from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage(''); // Réinitialise le message d'erreur à chaque tentative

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

      // LE BOUCLIER : On gère d'abord les erreurs (qui sont en texte simple)
      if (!response.ok) {
        const errorText = await response.text(); // On lit le texte envoyé par Spring Boot
        setMessage(errorText || "Identifiants incorrects.");
        return; // On arrête la fonction ici
      }

      // SUCCÈS : Si le code est 200 OK, là on peut lire le JSON !
      const data = await response.json();

      const utilisateurInfos = data.data ? data.data : data;

      // Sauvegarde des sessions
      localStorage.setItem('utilisateur', JSON.stringify(utilisateurInfos));

      if (utilisateurInfos.role === 'MEDECIN') {
        localStorage.setItem('medecinConnecte', JSON.stringify(utilisateurInfos));
      }

      // 💡 LA CORRECTION EST ICI : Redirection intelligente selon le rôle
      if (utilisateurInfos.role === 'MEDECIN') {
        navigate('/patients'); // Le médecin va gérer ses patients
      } else {
        navigate('/tableau-de-bord'); // Les autres voient les statistiques
      }

    } catch (error) {
      console.error("Détails de l'erreur :", error);
      setMessage("Erreur fatale : Impossible de contacter le serveur de l'hôpital.");
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Paper
        elevation={4}
        sx={{
          marginTop: 8,
          padding: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          borderRadius: 2
        }}
      >
        <Avatar sx={{ m: 1, bgcolor: '#c0392b', width: 56, height: 56 }}>
          <LocalHospitalIcon fontSize="large" />
        </Avatar>

        <Typography component="h1" variant="h5" sx={{ fontWeight: 'bold', color: '#333', mb: 3 }}>
          CHU - Transfusions
        </Typography>

        <Box component="form" onSubmit={handleLogin} sx={{ mt: 1, width: '100%' }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Courriel du personnel"
            name="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            sx={{
              mt: 3,
              mb: 2,
              bgcolor: '#2980b9',
              '&:hover': { bgcolor: '#1c5980' },
              fontWeight: 'bold',
              textTransform: 'none'
            }}
          >
            Se Connecter
          </Button>

          {message && (
            <Typography color="error" variant="body2" align="center" sx={{ mt: 2, fontWeight: 'bold' }}>
              {message}
            </Typography>
          )}
        </Box>
      </Paper>
    </Container>
  );
}

export default Login;