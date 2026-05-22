package com.example.GestionTransfusion.repositories;

import com.example.GestionTransfusion.entities.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PatientRepository extends JpaRepository<Patient, Long> {

    // Spring Data JPA va créer la requête SQL automatiquement !
    List<Patient> findByActifTrue();
}