package com.example.GestionTransfusion.controllers;

import com.example.GestionTransfusion.entities.Transfusion;
import com.example.GestionTransfusion.entities.Utilisateur;
import com.example.GestionTransfusion.entities.PocheSang;
import com.example.GestionTransfusion.repositories.TransfusionRepository;
import com.example.GestionTransfusion.repositories.UtilisateurRepository;
import com.example.GestionTransfusion.repositories.PatientRepository;
import com.example.GestionTransfusion.repositories.PocheSangRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/transfusions")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class TransfusionController {

    @Autowired
    private TransfusionRepository transfusionRepository;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private PocheSangRepository pocheSangRepository;

    public static class DemandeDTO {
        public Long patientId;
        public String typeProduit;
        public int quantitePoches;
        public String degreUrgence;
        public String service;
        public String medecinEmail;
        public String remarque;
    }

    @GetMapping
    public List<Transfusion> getAllTransfusions() {
        return transfusionRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> creerDemande(@RequestBody DemandeDTO dto) {
        try {
            Transfusion transfusion = new Transfusion();

            transfusion.setPatient(patientRepository.findById(dto.patientId)
                    .orElseThrow(() -> new RuntimeException("Patient introuvable")));

            Utilisateur medecin = utilisateurRepository.findAll().stream()
                    .filter(u -> u.getEmail().equals(dto.medecinEmail))
                    .findFirst()
                    .orElse(null);

            if (medecin != null) {
                transfusion.setMedecin(medecin);
                transfusion.setHopital(medecin.getHopital() != null && !medecin.getHopital().isEmpty()
                        ? medecin.getHopital() : "CHU Hassan II - Fès");
            } else {
                transfusion.setHopital("CHU Hassan II - Fès");
            }

            transfusion.setService(dto.service != null && !dto.service.isEmpty() ? dto.service : "Urgences");
            transfusion.setNombrePoches(dto.quantitePoches);
            transfusion.setDegreBesoin(dto.degreUrgence);
            transfusion.setTypeProduit(dto.typeProduit);
            transfusion.setStatut("EN_ATTENTE");
            transfusion.setDateTransfusion(LocalDateTime.now());

            transfusionRepository.save(transfusion);

            return ResponseEntity.ok("Demande enregistrée en base de données !");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Erreur serveur : " + e.getMessage());
        }
    }

    @GetMapping("/en-attente")
    public List<Transfusion> getDemandesEnAttente() {
        return transfusionRepository.findByStatut("EN_ATTENTE");
    }

    // LA MÉTHODE DE VALIDATION TOTALEMENT BLINDÉE
    @PutMapping("/{id}/statut")
    public ResponseEntity<?> mettreAJourStatut(
            @PathVariable Long id,
            @RequestParam String statut) {

        try {
            Transfusion transfusion = transfusionRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Demande introuvable"));

            // 1. Nettoyage de l'accent (Sécurité Anti-Bug)
            String statutPropre = statut;
            if (statut.toUpperCase().contains("VALID")) {
                statutPropre = "VALIDÉE";
            } else if (statut.toUpperCase().contains("REJET") || statut.toUpperCase().contains("REFUS")) {
                statutPropre = "REJETÉE";
            }

            // 2. GESTION DYNAMIQUE DU STOCK
            if (statutPropre.equals("VALIDÉE")) {
                if (transfusion.getPatient() == null) {
                    return ResponseEntity.badRequest().body("Erreur : Le patient associé à cette demande a été supprimé.");
                }

                String groupeSanguin = transfusion.getPatient().getGroupeSanguin();

                // On vérifie le frigo
                List<PocheSang> pochesDispo = pocheSangRepository.findByGroupeSanguinAndStatut(groupeSanguin, "EN_STOCK");

                // Y a-t-il assez de sang ?
                if (pochesDispo.size() >= transfusion.getNombrePoches()) {
                    for (int i = 0; i < transfusion.getNombrePoches(); i++) {
                        PocheSang poche = pochesDispo.get(i);
                        poche.setStatut("TRANSFUSEE");
                        pocheSangRepository.save(poche);

                        if (i == 0) {
                            transfusion.setPocheSang(poche);
                        }
                    }
                } else {
                    // LE MESSAGE CLAIR ENVOYÉ À L'ADMIN
                    return ResponseEntity.badRequest().body("STOCK INSUFFISANT 🩸\nIl vous faut " + transfusion.getNombrePoches() + " poche(s) de " + groupeSanguin + ", mais il n'y en a que " + pochesDispo.size() + " dans le frigo.\n👉 Allez dans l'onglet 'Stock de Sang' pour en ajouter !");
                }
            }

            // 3. Si tout est OK (ou si c'est un rejet), on sauvegarde
            transfusion.setStatut(statutPropre);
            transfusionRepository.save(transfusion);

            return ResponseEntity.ok("Décision enregistrée avec succès !");

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Erreur interne Java : " + e.getMessage());
        }
    }
}