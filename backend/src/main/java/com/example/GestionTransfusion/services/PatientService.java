package com.example.GestionTransfusion.services;

import com.example.GestionTransfusion.entities.Patient;
import com.example.GestionTransfusion.repositories.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PatientService {

    @Autowired
    private PatientRepository patientRepository;

    // Ajouter un patient
    public Patient ajouterPatient(Patient patient) {
        return patientRepository.save(patient);
    }

    // MODIFIÉ : Ne lister que les patients dont "actif" est à "true"
    public List<Patient> listerPatients() {
        return patientRepository.findByActifTrue();
    }

    // MODIFIÉ : Désactiver le patient au lieu de le supprimer de la base
    public void supprimerPatient(Long id) {
        // On récupère le patient
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient introuvable avec l'ID : " + id));

        // On le cache
        patient.setActif(false);

        // On sauvegarde le changement
        patientRepository.save(patient);
    }
}