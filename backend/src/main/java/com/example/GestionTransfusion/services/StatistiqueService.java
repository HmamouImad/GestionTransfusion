package com.example.GestionTransfusion.services;

import com.example.GestionTransfusion.repositories.PatientRepository;
import com.example.GestionTransfusion.repositories.PocheSangRepository;
import com.example.GestionTransfusion.repositories.TransfusionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class StatistiqueService {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private TransfusionRepository transfusionRepository;

    @Autowired
    private PocheSangRepository pocheSangRepository;

    // Méthode pour générer un rapport complet
    public Map<String, Long> obtenirTableauDeBord() {
        Map<String, Long> statistiques = new HashMap<>();

        // 1. Nombre total de patients enregistrés
        statistiques.put("totalPatients", patientRepository.count());

        // 2. Nombre total de transfusions réalisées
        statistiques.put("totalTransfusions", transfusionRepository.count());

        // 3. Stock actuel (Poches non utilisées) - On suppose que le statut par défaut est "DISPONIBLE"
        statistiques.put("pochesEnStock", pocheSangRepository.countByStatut("DISPONIBLE"));

        // 4. Nombre de poches déjà utilisées
        statistiques.put("pochesTransfusees", pocheSangRepository.countByStatut("TRANSFUSEE"));

        return statistiques;
    }
}