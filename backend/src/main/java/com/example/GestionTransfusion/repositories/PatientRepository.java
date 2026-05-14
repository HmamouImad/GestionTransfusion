package com.example.GestionTransfusion.repositories;

import com.example.GestionTransfusion.entities.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {

    // Spring Boot comprendra tout seul qu'il doit chercher un patient par sa CIN !
    Patient findByCin(String cin);
}