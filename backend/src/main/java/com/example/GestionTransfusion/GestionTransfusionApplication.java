package com.example.GestionTransfusion;

import com.example.GestionTransfusion.entities.Utilisateur;
import com.example.GestionTransfusion.repositories.UtilisateurRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.Optional;

@SpringBootApplication
public class GestionTransfusionApplication {

    public static void main(String[] args) {
        SpringApplication.run(GestionTransfusionApplication.class, args);
    }

    // FORCE LA CRÉATION ET LES MOTS DE PASSE DES 4 COMPTES DE TEST
    @Bean
    CommandLineRunner initDatabase(UtilisateurRepository utilisateurRepository) {
        return args -> {


            // 1. COMPTE MÉDECIN
            Optional<Utilisateur> optMedecin = utilisateurRepository.findByEmail("medecin@chu.ma");
            if (optMedecin.isPresent()) {
                Utilisateur medecin = optMedecin.get();
                medecin.setPassword("1234");
                utilisateurRepository.save(medecin);
            } else {
                Utilisateur medecin = new Utilisateur();
                medecin.setNom("Dr. Amrani");
                medecin.setEmail("medecin@chu.ma");
                medecin.setPassword("1234");
                medecin.setRole("MEDECIN");
                medecin.setHopital("CHU Hassan II");
                medecin.setService("Urgences");
                utilisateurRepository.save(medecin);
            }
            System.out.println("✅ MÉDECIN PRÊT : medecin@chu.ma -> 1234");


            // 2. COMPTE ADMINISTRATEUR
            Optional<Utilisateur> optAdmin = utilisateurRepository.findByEmail("admin@chu.ma");
            if (optAdmin.isPresent()) {
                Utilisateur admin = optAdmin.get();
                admin.setPassword("1234");
                admin.setRole("ADMIN");
                utilisateurRepository.save(admin);
            } else {
                Utilisateur admin = new Utilisateur();
                admin.setNom("Directeur CHU");
                admin.setEmail("admin@chu.ma");
                admin.setPassword("1234");
                admin.setRole("ADMIN");
                admin.setHopital("CHU Hassan II");
                admin.setService("Direction Générale");
                utilisateurRepository.save(admin);
            }
            System.out.println("✅ ADMIN PRÊT : admin@chu.ma -> 1234");


            // 3. COMPTE GESTIONNAIRE (Banque de Sang)
            Optional<Utilisateur> optGest = utilisateurRepository.findByEmail("gestionnaire@chu.ma");
            if (optGest.isPresent()) {
                Utilisateur gest = optGest.get();
                gest.setPassword("1234");
                gest.setRole("GESTIONNAIRE");
                utilisateurRepository.save(gest);
            } else {
                Utilisateur gest = new Utilisateur();
                gest.setNom("Responsable CTS");
                gest.setEmail("gestionnaire@chu.ma");
                gest.setPassword("1234");
                gest.setRole("GESTIONNAIRE");
                gest.setHopital("Centre de Transfusion");
                gest.setService("Banque de Sang");
                utilisateurRepository.save(gest);
            }
            System.out.println("✅ GESTIONNAIRE PRÊT : gestionnaire@chu.ma -> 1234");


            // 4. COMPTE SUPER ADMINISTRATEUR
            Optional<Utilisateur> optSuper = utilisateurRepository.findByEmail("superadmin@chu.ma");
            if (optSuper.isPresent()) {
                Utilisateur superAdmin = optSuper.get();
                superAdmin.setPassword("1234");
                superAdmin.setRole("SUPER_ADMIN");
                utilisateurRepository.save(superAdmin);
            } else {
                Utilisateur superAdmin = new Utilisateur();
                superAdmin.setNom("Super Admin IT");
                superAdmin.setEmail("superadmin@chu.ma");
                superAdmin.setPassword("1234");
                superAdmin.setRole("SUPER_ADMIN");
                superAdmin.setHopital("Ministère de la Santé");
                superAdmin.setService("Support Technique");
                utilisateurRepository.save(superAdmin);
            }
            System.out.println("✅ SUPER ADMIN PRÊT : superadmin@chu.ma -> 1234");
        };
    }
}