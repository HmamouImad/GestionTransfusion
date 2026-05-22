package com.example.GestionTransfusion.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "transfusions")
@Data
public class Transfusion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne
    @JoinColumn(name = "medecin_id")
    private Utilisateur medecin;

    // LES CHAMPS RETROUVÉS (Qui règlent tes erreurs dans TransfusionService)
    @ManyToOne
    @JoinColumn(name = "poche_sang_id", nullable = true) // 💡 Autorise MySQL à enregistrer la demande sans poche au départ
    private PocheSang pocheSang;

    private LocalDateTime dateTransfusion;

    // ---------------------------------------------------

    private int nombrePoches;

    // Les champs régionaux pour la traçabilité
    private String hopital;
    private String service;
    private String typeProduit;
    private String degreBesoin;

    private String statut = "EN_ATTENTE";
    private LocalDateTime dateDemande = LocalDateTime.now();
}