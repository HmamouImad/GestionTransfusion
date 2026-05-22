package com.example.GestionTransfusion.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

import org.hibernate.annotations.NotFound;
import org.hibernate.annotations.NotFoundAction;
// 💡 NOUVEL IMPORT POUR L'ASTUCE
import org.hibernate.annotations.DynamicUpdate;

@Entity
@Table(name = "patients")
@Data
@NoArgsConstructor
@AllArgsConstructor
@DynamicUpdate // 💡 LA MAGIE EST ICI : Ne met à jour que les champs modifiés !
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false)
    private String prenom;

    @Column(unique = true, nullable = false)
    private String cin;

    @Column(nullable = false)
    private LocalDate dateNaissance;

    @Column(nullable = false, length = 3)
    private String groupeSanguin;

    @Column(columnDefinition = "TEXT")
    private String antecedentsMedicaux;

    @Column(nullable = false)
    private boolean actif = true;

    // Le bouclier anti-plantage en lecture
    @ManyToOne
    @JoinColumn(name = "medecin_id", nullable = true)
    @NotFound(action = NotFoundAction.IGNORE)
    private Utilisateur medecin;
}