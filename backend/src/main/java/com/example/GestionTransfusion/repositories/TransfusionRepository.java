package com.example.GestionTransfusion.repositories;

import com.example.GestionTransfusion.entities.Transfusion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List; // 💡 N'oublie pas cet import !

@Repository
public interface TransfusionRepository extends JpaRepository<Transfusion, Long> {

    // La méthode qui permet à Spring Boot de générer le bon SQL automatiquement
    List<Transfusion> findByStatut(String statut);

}