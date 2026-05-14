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

    try {
      const response = await fetch(`/api/utilisateurs/connexion`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await response.json();

      if (data.status === 'error') {
        setMessage("Erreur : " + data.message);
      } else {
        localStorage.setItem('utilisateur', JSON.stringify(data.data));
        navigate('/tableau-de-bord');
      }

    } catch (error) {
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
              '&:hover': { bgcolor: '#1c5980' }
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