package com.example.GestionTransfusion.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "patients")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false)
    private String prenom;

    // Le numéro de dossier médical ou la CIN pour l'identifier formellement
    @Column(unique = true, nullable = false)
    private String cin;

    @Column(nullable = false)
    private LocalDate dateNaissance;

    // Crucial pour vérifier la compatibilité lors de la transfusion
    @Column(nullable = false, length = 3)
    private String groupeSanguin;

    // Optionnel : un champ pour noter des allergies ou des antécédents médicaux
    @Column(columnDefinition = "TEXT")
    private String antecedentsMedicaux;
}