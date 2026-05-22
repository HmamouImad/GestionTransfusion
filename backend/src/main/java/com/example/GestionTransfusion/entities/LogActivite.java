package com.example.GestionTransfusion.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "logs_activite")
@Data
public class LogActivite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDateTime dateAction;

    @Column(nullable = false)
    private String action; // ex: "CONNEXION", "VALIDATION_DEMANDE", "SUPPRESSION_COMPTE"

    @Column(length = 500)
    private String description; // Détails de l'action

    @Column(nullable = false)
    private String utilisateurEmail; // Pour savoir exactement QUI a fait l'action
}