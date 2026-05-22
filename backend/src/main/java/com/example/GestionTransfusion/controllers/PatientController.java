package com.example.GestionTransfusion.controllers;

import com.example.GestionTransfusion.entities.Patient;
import com.example.GestionTransfusion.entities.Utilisateur;
import com.example.GestionTransfusion.services.PatientService;
import com.example.GestionTransfusion.repositories.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class PatientController {

    @Autowired
    private PatientService patientService;

    // 1. On appelle le repository pour pouvoir chercher le médecin dans la base
    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @GetMapping
    public List<Patient> getPatients() {
        return patientService.listerPatients();
    }

    // 2. Méthode POST blindée contre l'erreur 500
    @PostMapping
    public ResponseEntity<?> addPatient(@RequestBody Patient patient) {
        try {
            // On vérifie que React a bien envoyé l'ID du médecin
            if (patient.getMedecin() != null && patient.getMedecin().getId() != null) {

                // On récupère l'objet complet du médecin depuis la base de données
                Utilisateur vraiMedecin = utilisateurRepository.findById(patient.getMedecin().getId())
                        .orElseThrow(() -> new RuntimeException("Médecin introuvable dans la base de données"));

                // On attache le vrai médecin au dossier du patient
                patient.setMedecin(vraiMedecin);
            } else {
                return ResponseEntity.badRequest().body("Refusé : Le patient doit être rattaché à un médecin.");
            }

            // On délègue la sauvegarde à ton Service (Architecture propre)
            Patient patientSauvegarde = patientService.ajouterPatient(patient);
            return ResponseEntity.ok(patientSauvegarde);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur serveur lors de la création : " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> supprimerPatient(@PathVariable Long id) {
        patientService.supprimerPatient(id);
        return ResponseEntity.ok().build();
    }
}