package com.example.GestionTransfusion.entities;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "utilisateurs")
@Data
public class Utilisateur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    private String nom;

    @Column(name = "is_archived")
    private boolean isArchived = false;

    private String role;


    private String hopital;
    private String service;

    private String telephone;

}