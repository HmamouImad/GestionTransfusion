package com.example.GestionTransfusion.controllers;

import com.example.GestionTransfusion.entities.Patient;
import com.example.GestionTransfusion.services.PatientService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin("*") // Permet à ton futur frontend (HTML/Angular) de communiquer avec cette API
public class PatientController {

    @Autowired
    private PatientService patientService;

    // Lien pour afficher la liste des patients : http://localhost:8080/api/patients
    @GetMapping
    public List<Patient> getPatients() {
        return patientService.listerPatients();
    }

    // Lien pour ajouter un patient (via POST)
    @PostMapping
    public Patient addPatient(@RequestBody Patient patient) {
        return patientService.ajouterPatient(patient);
    }
}