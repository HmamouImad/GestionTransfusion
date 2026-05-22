package com.example.GestionTransfusion.controllers;

import com.example.GestionTransfusion.repositories.PocheSangRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stock")
@CrossOrigin(origins = "http://localhost:5173") // On autorise React à lire ces données
public class StockController {

    @Autowired
    private PocheSangRepository pocheSangRepository;

    @GetMapping
    public Map<String, Long> getStockActuel() {
        // On récupère le résultat de notre requête
        List<Object[]> resultat = pocheSangRepository.countStockByGroupeSanguin();

        // On transforme le résultat en un format simple pour React (ex: "A+" -> 15)
        Map<String, Long> stockMap = new HashMap<>();
        for (Object[] ligne : resultat) {
            String groupe = (String) ligne[0];
            Long quantite = (Long) ligne[1];
            stockMap.put(groupe, quantite);
        }

        return stockMap;
    }
}