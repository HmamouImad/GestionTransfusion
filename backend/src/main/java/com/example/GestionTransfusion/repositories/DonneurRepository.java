package com.example.GestionTransfusion.repositories;

import com.example.GestionTransfusion.entities.Donneur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DonneurRepository extends JpaRepository<Donneur, Long> {
}