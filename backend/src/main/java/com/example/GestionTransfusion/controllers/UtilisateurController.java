package com.example.GestionTransfusion.controllers;

import com.example.GestionTransfusion.entities.LogActivite;
import com.example.GestionTransfusion.entities.Utilisateur;
import com.example.GestionTransfusion.repositories.LogActiviteRepository;
import com.example.GestionTransfusion.repositories.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class UtilisateurController {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private LogActiviteRepository logActiviteRepository;

    @GetMapping
    public List<Utilisateur> getAllUtilisateurs() {
        return utilisateurRepository.findAll();
    }

    @PostMapping("/ajouter")
    public ResponseEntity<?> creerUtilisateur(@RequestBody Utilisateur nouvelUtilisateur) {
        nouvelUtilisateur.setArchived(false);

        try {
            utilisateurRepository.save(nouvelUtilisateur);

            //SÉCURITÉ : On crée et on sauvegarde le log d'activité !
            LogActivite log = new LogActivite();
            log.setDateAction(LocalDateTime.now());
            log.setAction("CRÉATION_COMPTE");
            log.setDescription("Création du compte pour le profil : " + nouvelUtilisateur.getNom() + " (" + nouvelUtilisateur.getRole() + ")");
            log.setUtilisateurEmail("superadmin@chu.ma"); // Temporaire, en attendant la session dynamique
            logActiviteRepository.save(log);

            return ResponseEntity.ok("Compte créé avec succès !");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erreur : Cet email est déjà utilisé.");
        }
    }

    @PutMapping("/{id}/toggle-archive")
    public ResponseEntity<?> basculerArchivage(@PathVariable Long id) {
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        utilisateur.setArchived(!utilisateur.isArchived());
        utilisateurRepository.save(utilisateur);

        //SÉCURITÉ : On enregistre aussi le blocage/déblocage d'un compte
        LogActivite log = new LogActivite();
        log.setDateAction(LocalDateTime.now());
        log.setAction(utilisateur.isArchived() ? "BLOCAGE_COMPTE" : "DÉBLOCAGE_COMPTE");
        log.setDescription("Modification du statut d'accès pour : " + utilisateur.getNom());
        log.setUtilisateurEmail("superadmin@chu.ma");
        logActiviteRepository.save(log);

        String etat = utilisateur.isArchived() ? "désactivé (archivé)" : "réactivé";
        return ResponseEntity.ok("Le compte a été " + etat + " avec succès !");
    }

    // Mise à jour du profil (Téléphone et Mot de passe)
    // ROUTE SÉCURISÉE : Mise à jour du profil avec vérification de l'ancien mot de passe
    @PutMapping("/profil/{id}")
    public ResponseEntity<?> mettreAJourProfil(@PathVariable Long id, @RequestBody java.util.Map<String, String> payload) {
        Utilisateur utilisateurExistant = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        // 1. Mise à jour du téléphone
        if (payload.containsKey("telephone")) {
            utilisateurExistant.setTelephone(payload.get("telephone"));
        }

        // 2. Gestion hautement sécurisée du mot de passe
        if (payload.containsKey("changerPassword") && payload.get("changerPassword").equals("true")) {
            String ancienPassword = payload.get("ancienPassword");
            String nouveauPassword = payload.get("nouveauPassword");

            // On vérifie que le médecin connaît bien son mot de passe actuel
            if (!utilisateurExistant.getPassword().equals(ancienPassword)) {
                return ResponseEntity.badRequest().body("Erreur : L'ancien mot de passe est incorrect. Mise à jour annulée.");
            }

            // Si c'est le bon, on applique le nouveau mot de passe
            utilisateurExistant.setPassword(nouveauPassword);
        }

        utilisateurRepository.save(utilisateurExistant);

        // Audit de sécurité
        LogActivite log = new LogActivite();
        log.setDateAction(LocalDateTime.now());
        log.setAction("MISE_A_JOUR_PROFIL");
        log.setDescription("Mise à jour sécurisée des informations personnelles.");
        log.setUtilisateurEmail(utilisateurExistant.getEmail());
        logActiviteRepository.save(log);

        return ResponseEntity.ok(utilisateurExistant);
    }
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Utilisateur credentials) {
        // 1. On cherche l'utilisateur par son email
        java.util.Optional<Utilisateur> userOpt = utilisateurRepository.findByEmail(credentials.getEmail());

        // S'il n'existe pas
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Erreur : Utilisateur introuvable");
        }

        Utilisateur user = userOpt.get();

        // 2. On vérifie si le compte est bloqué/archivé
        if (user.isArchived()) {
            return ResponseEntity.status(403).body("Erreur : Ce compte a été désactivé par l'Administrateur.");
        }

        // 3. On vérifie le mot de passe
        if (!user.getPassword().equals(credentials.getPassword())) {
            return ResponseEntity.status(401).body("Erreur : Mot de passe incorrect.");
        }

        // SÉCURITÉ : On trace la connexion dans l'Audit !
        LogActivite log = new LogActivite();
        log.setDateAction(LocalDateTime.now());
        log.setAction("CONNEXION");
        log.setDescription("Connexion réussie au système.");
        log.setUtilisateurEmail(user.getEmail());
        logActiviteRepository.save(log);

        // 4. Tout est bon, on renvoie les données de l'utilisateur à React
        return ResponseEntity.ok(user);
    }
}