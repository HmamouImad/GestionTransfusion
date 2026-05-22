package com.example.GestionTransfusion.repositories;

import com.example.GestionTransfusion.entities.LogActivite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LogActiviteRepository extends JpaRepository<LogActivite, Long> {
    // Cette méthode nous permettra plus tard de trier les logs du plus récent au plus ancien
    List<LogActivite> findAllByOrderByDateActionDesc();
}