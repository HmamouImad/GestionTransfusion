package com.example.GestionTransfusion.repositories;

import com.example.GestionTransfusion.entities.PocheSang;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PocheSangRepository extends JpaRepository<PocheSang, Long> {
    long countByStatut(String statut);
}