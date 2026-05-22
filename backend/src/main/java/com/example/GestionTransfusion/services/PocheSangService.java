package com.example.GestionTransfusion.services;

import com.example.GestionTransfusion.entities.PocheSang;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.GestionTransfusion.repositories.PocheSangRepository;

import java.time.LocalDate;
import java.util.List;

@Service
public class PocheSangService {

    @Autowired
    private PocheSangRepository pocheSangRepository;

    // 1. Ajouter une nouvelle poche au stock
    public PocheSang ajouterPoche(PocheSang poche) {
        // Par défaut, quand on ajoute une poche, elle est en stock
        poche.setStatut("EN_STOCK");
        return pocheSangRepository.save(poche);
    }

    // 2. Voir toutes les poches disponibles
    public List<PocheSang> listerToutesLesPoches() {
        return pocheSangRepository.findAll();
    }

    // 3. Règle métier (Mission 5) : Vérifier si une poche est périmée
    public boolean estPerimee(PocheSang poche) {
        LocalDate aujourdHui = LocalDate.now();
        // Si la date d'expiration est avant (isBefore) aujourd'hui, c'est périmé
        return poche.getDateExpiration().isBefore(aujourdHui);
    }

}