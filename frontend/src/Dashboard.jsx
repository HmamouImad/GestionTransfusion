import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import StockSang from './components/StockSang';
import ListePatients from './components/ListePatients';
import DemandeTransfusion from './components/DemandeTransfusion';
import HistoriqueTransfusions from './components/HistoriqueTransfusions';
import StatistiquesGlobales from './components/StatistiquesGlobales';
import GestionComptesUtilisateurs from './components/GestionComptesUtilisateurs';
import ValidationDemandes from './components/ValidationDemandes';
import SuiviDemandesMedecin from './components/SuiviDemandesMedecin';
import AjouterPatient from './components/AjouterPatient';
import AuditSecurite from './components/AuditSecurite';
import MonProfil from './components/MonProfil';

const Dashboard = () => {
  const navigate = useNavigate();
  const [utilisateur, setUtilisateur] = useState(null);
  //Pour savoir si on affiche le profil ou le tableau de bord
  const [afficherProfil, setAfficherProfil] = useState(false);

  useEffect(() => {
    const sessionActive = localStorage.getItem('utilisateur');

    if (!sessionActive) {
      navigate('/login');
    } else {
      setUtilisateur(JSON.parse(sessionActive));
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('utilisateur');
    localStorage.removeItem('medecinConnecte');
    navigate('/login');
  };

  if (!utilisateur) return null;

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>

      {/* --- BARRE DE NAVIGATION SUPÉRIEURE --- */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginBottom: '10px' }}>
        <button
          onClick={() => setAfficherProfil(!afficherProfil)}
          style={{
            backgroundColor: afficherProfil ? '#7f8c8d' : '#3498db',
            color: 'white', border: 'none', padding: '10px 20px',
            borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
          }}
        >
          {afficherProfil ? '🔙 Retour au Tableau de bord' : '⚙️ Mon Profil'}
        </button>

        <button
          onClick={handleLogout}
          style={{
            backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '10px 20px',
            borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
          }}
        >
          🚪 Se déconnecter
        </button>
      </div>

      {/* Si l'utilisateur a cliqué sur "Mon Profil", on affiche QUE le profil */}
      {afficherProfil ? (
        <MonProfil />
      ) : (
        /* SINON, on affiche le tableau de bord classique */
        <>
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <h1 style={{ color: '#2c3e50', fontSize: '3em', margin: '0' }}>🏥 {utilisateur.hopital || 'Centre Hospitalier'}</h1>
            <h2 style={{ color: '#34495e', marginTop: '10px' }}>Système de Gestion des Transfusions</h2>
            <p style={{ color: '#7f8c8d', fontSize: '1.2em', marginBottom: '5px' }}>
              Bienvenue dans votre espace sécurisé, <b>{utilisateur.nom || 'Utilisateur'}</b>.
            </p>
            <span style={{
              backgroundColor: '#3498db', color: 'white', padding: '5px 15px',
              borderRadius: '15px', fontWeight: 'bold', fontSize: '0.9em'
            }}>
              Rôle : {utilisateur.role || 'NON DÉFINI'}
            </span>
          </div>

          {utilisateur.role === 'MEDECIN' && (
            <>
              <AjouterPatient />
              <DemandeTransfusion />
              <SuiviDemandesMedecin />
              <div style={{ height: '40px' }}></div>
              <ListePatients />
              <div style={{ height: '40px' }}></div>
              <HistoriqueTransfusions />
            </>
          )}

          {utilisateur.role === 'GESTIONNAIRE' && (
            <>
              <ValidationDemandes />
              <div style={{ height: '40px' }}></div>
              <StockSang />
              <div style={{ height: '40px' }}></div>
              <HistoriqueTransfusions />
            </>
          )}

          {utilisateur.role === 'ADMIN' && (
            <>
              <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <h2 style={{ color: '#2c3e50' }}>📊 Espace Décisionnel</h2>
              </div>
              <StatistiquesGlobales />
            </>
          )}

          {utilisateur.role === 'SUPER_ADMIN' && (
            <>
              <div style={{ backgroundColor: '#fcf3cf', padding: '15px', borderRadius: '5px', marginBottom: '20px', border: '1px solid #f39c12' }}>
                <h4 style={{ margin: 0, color: '#d35400' }}>⚠️ Mode Super-Administration Activé : Vous avez tous les droits sur le système.</h4>
              </div>

              <GestionComptesUtilisateurs />
              <div style={{ height: '40px' }}></div>

              <AuditSecurite />
              <div style={{ height: '60px' }}></div>

              <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <h2 style={{ color: '#2c3e50' }}>📊 Statistiques Globales</h2>
              </div>
              <StatistiquesGlobales />
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;