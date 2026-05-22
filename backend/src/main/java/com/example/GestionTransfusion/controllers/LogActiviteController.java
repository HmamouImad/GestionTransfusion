package com.example.GestionTransfusion.controllers;

import com.example.GestionTransfusion.entities.LogActivite;
import com.example.GestionTransfusion.repositories.LogActiviteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/logs")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class LogActiviteController {

    @Autowired
    private LogActiviteRepository logActiviteRepository;

    // Permet au Super Admin de récupérer tous les logs (du plus récent au plus ancien)
    @GetMapping
    public List<LogActivite> getAllLogs() {
        return logActiviteRepository.findAllByOrderByDateActionDesc();
    }
}