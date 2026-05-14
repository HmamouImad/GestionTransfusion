package com.example.GestionTransfusion.services;

import com.example.GestionTransfusion.entities.Utilisateur;
import com.example.GestionTransfusion.repositories.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UtilisateurService {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private PasswordEncoder passwordEncoder; // L'outil de cryptage

    // 1. Ajouter un nouveau membre du personnel
    public Utilisateur ajouterUtilisateur(Utilisateur utilisateur) {
        utilisateur.setArchived(false);

        // CRYPTAGE DU MOT DE PASSE AVANT SAUVEGARDE
        String motDePasseCrypte = passwordEncoder.encode(utilisateur.getPassword());
        utilisateur.setPassword(motDePasseCrypte);

        return utilisateurRepository.save(utilisateur);
    }

    // 2. Le système de connexion sécurisé (Login)
    public Utilisateur seConnecter(String email, String password) {
        Optional<Utilisateur> utilisateurOpt = utilisateurRepository.findByEmail(email);

        if (utilisateurOpt.isPresent()) {
            Utilisateur utilisateur = utilisateurOpt.get();

            if (utilisateur.isArchived()) {
                throw new RuntimeException("Accès refusé : Ce compte a été désactivé.");
            }

            // On compare le mot de passe tapé avec celui crypté dans la base
            if (passwordEncoder.matches(password, utilisateur.getPassword())) {
                return utilisateur; // Connexion réussie !
            } else {
                throw new RuntimeException("Mot de passe incorrect.");
            }
        } else {
            throw new RuntimeException("Aucun utilisateur trouvé avec cet email.");
        }
    }
}