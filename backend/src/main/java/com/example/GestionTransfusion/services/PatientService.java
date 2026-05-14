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

    // Lister tous les patients
    public List<Patient> listerPatients() {
        return patientRepository.findAll();
    }
     
}