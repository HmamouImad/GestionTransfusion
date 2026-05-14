package com.example.GestionTransfusion.repositories;

import com.example.GestionTransfusion.entities.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {

    // Cette méthode va chercher un compte en utilisant l'email fourni lors du login
    Optional<Utilisateur> findByEmail(String email);
}
