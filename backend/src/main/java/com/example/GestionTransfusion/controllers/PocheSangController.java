package com.example.GestionTransfusion.controllers;

import com.example.GestionTransfusion.entities.PocheSang;
import com.example.GestionTransfusion.services.PocheSangService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/poches")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class PocheSangController {

    @Autowired
    private PocheSangService pocheSangService;

    // Route pour récupérer le stock actuel (déjà utile pour ton tableau de bord)
    @GetMapping
    public List<PocheSang> listerToutesLesPoches() {
        return pocheSangService.listerToutesLesPoches();
    }

    // LA ROUTE CRUCIALE POUR TON FORMULAIRE D'AJOUT
    @PostMapping("/ajouter")
    public PocheSang ajouterPoche(@RequestBody PocheSang poche) {

        // On donne un statut par défaut à la nouvelle poche pour que MySQL l'accepte
        poche.setStatut("EN_STOCK");

        return pocheSangService.ajouterPoche(poche);
    }
}