package com.example.GestionTransfusion.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "transfusions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Transfusion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Utilisation de LocalDateTime pour avoir la date ET l'heure exacte de l'acte
    @Column(nullable = false)
    private LocalDateTime dateTransfusion;

    // 1. Quel patient reçoit le sang ?
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    // 2. Quelle poche est utilisée ? (Une poche ne sert qu'à une seule transfusion)
    @OneToOne
    @JoinColumn(name = "poche_sang_id", nullable = false, unique = true)
    private PocheSang pocheSang;

    // 3. Quel médecin/infirmier a validé ou effectué l'acte ?
    @ManyToOne
    @JoinColumn(name = "utilisateur_id", nullable = false)
    private Utilisateur medecin;

    // Pour noter comment le patient a réagi (ex: "Transfusion réussie", "Légère fièvre")
    @Column(columnDefinition = "TEXT")
    private String observations;
}