package com.example.GestionTransfusion.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "poches_sang")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PocheSang {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Le code-barres unique collé sur la poche (Traçabilité)
    @Column(unique = true, nullable = false)
    private String codeBarre;

    @Column(nullable = false)
    private LocalDate datePrelevement;

    // Le sang a une durée de vie limitée (généralement 42 jours pour les globules rouges)
    @Column(nullable = false)
    private LocalDate dateExpiration;

    // Ex: "EN_STOCK", "TRANSFUSEE", "JOUETEE_PERIMEE"
    @Column(nullable = false)
    private String statut;

    // Relation : Plusieurs poches peuvent appartenir à un même donneur (au fil des années)
    @ManyToOne
    @JoinColumn(name = "donneur_id", nullable = false)
    private Donneur donneur;
}