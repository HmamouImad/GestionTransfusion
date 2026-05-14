package com.example.GestionTransfusion.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "donneurs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Donneur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false)
    private String prenom;

    // La CIN est essentielle pour identifier formellement une personne au CHU
    @Column(unique = true, nullable = false)
    private String cin;

    @Column(nullable = false, length = 3)
    private String groupeSanguin; // Ex: A+, O-, AB+

    private String telephone;

    // Très important : la loi impose un délai minimum entre deux dons de sang
    private LocalDate dateDernierDon;
}