package com.example.GestionTransfusion.controllers;

import com.example.GestionTransfusion.services.TransfusionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transfusions")
public class TransfusionController {

    @Autowired
    private TransfusionService transfusionService;

    // Lien web pour tester la compatibilité facilement
    @GetMapping("/test-compatibilite")
    public String testerCompatibilite(@RequestParam String donneur, @RequestParam String receveur) {

        boolean estCompatible = transfusionService.verifierCompatibilite(donneur, receveur);

        if (estCompatible) {
            return "SUCCÈS : Transfusion autorisée. Le sang " + donneur + " est compatible avec le patient " + receveur + ".";
        } else {
            return "DANGER : Transfusion REFUSÉE ! Le sang " + donneur + " est mortel pour un patient " + receveur + ".";
        }
    }
}