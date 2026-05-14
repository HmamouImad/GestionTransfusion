package com.example.GestionTransfusion.controllers;

import com.example.GestionTransfusion.entities.Utilisateur;
import com.example.GestionTransfusion.services.UtilisateurService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/utilisateurs")

public class UtilisateurController {

    @Autowired
    private UtilisateurService utilisateurService;

    @PostMapping("/ajouter")
    public Utilisateur ajouterUtilisateur(@RequestBody Utilisateur utilisateur) {
        return utilisateurService.ajouterUtilisateur(utilisateur);
    }

    // ☢️ LA SOLUTION DÉFINITIVE AVEC RESPONSE ENTITY
    @PostMapping("/connexion")
    public ResponseEntity<?> seConnecter(@RequestBody Map<String, String> identifiants) {
        String emailRecu = identifiants.get("email");
        String passwordRecu = identifiants.get("password");

        System.out.println("⚡ Tentative de connexion pour : " + emailRecu);

        try {
            // On essaie de connecter l'utilisateur
            Utilisateur user = utilisateurService.seConnecter(emailRecu, passwordRecu);
            System.out.println("✅ Succès pour : " + emailRecu);

            // Si ça marche, on renvoie un code 200 OK avec les données du médecin
            return ResponseEntity.ok(user);

        } catch (RuntimeException e) {
            System.out.println("❌ Échec de connexion : " + e.getMessage());

            // LA CORRECTION : On utilise 400 au lieu de 401 pour ne pas déclencher la fenêtre du navigateur !
            return ResponseEntity.status(400).body(Map.of("erreur", e.getMessage()));
        }
    }
}