package com.example.GestionTransfusion.repositories;

import com.example.GestionTransfusion.entities.Transfusion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TransfusionRepository extends JpaRepository<Transfusion, Long> {
}