package com.example.GestionTransfusion.config;

import com.example.GestionTransfusion.entities.Utilisateur;
import com.example.GestionTransfusion.repositories.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        System.out.println("🔄 Lancement de la vérification des comptes de test...");

        // 1. Ajout du Gestionnaire
        try {
            Utilisateur gestionnaire = new Utilisateur();
            gestionnaire.setNom("Tech. Bennani");
            gestionnaire.setEmail("gestionnaire@chu.ma");
            gestionnaire.setPassword(passwordEncoder.encode("1234"));
            gestionnaire.setRole("GESTIONNAIRE");
            utilisateurRepository.save(gestionnaire);
            System.out.println("✅ Compte GESTIONNAIRE ajouté !");
        } catch (Exception e) {
            System.out.println("⏩ Le compte GESTIONNAIRE existe déjà, on passe.");
        }

        // 💡 NOUVEAU : 1.5 Ajout du Médecin de test
        try {
            Utilisateur medecin = new Utilisateur();
            medecin.setNom("Dr. Amrani");
            medecin.setEmail("medecin@chu.ma");
            medecin.setPassword(passwordEncoder.encode("1234"));
            medecin.setRole("MEDECIN");
            medecin.setHopital("CHU Hassan II - Fès");
            utilisateurRepository.save(medecin);
            System.out.println("✅ Compte MEDECIN ajouté !");
        } catch (Exception e) {
            System.out.println("⏩ Le compte MEDECIN existe déjà, on passe.");
        }

        // 2. Ajout de l'Administrateur
        try {
            Utilisateur admin = new Utilisateur();
            admin.setNom("Admin Hôpital");
            admin.setEmail("admin@chu.ma");
            admin.setPassword(passwordEncoder.encode("1234"));
            admin.setRole("ADMIN");
            utilisateurRepository.save(admin);
            System.out.println("✅ Compte ADMIN ajouté !");
        } catch (Exception e) {
            System.out.println("⏩ Le compte ADMIN existe déjà, on passe.");
        }

        // 3. Ajout du Super Administrateur
        try {
            Utilisateur superAdmin = new Utilisateur();
            superAdmin.setNom("Directeur IT");
            superAdmin.setEmail("superadmin@chu.ma");
            superAdmin.setPassword(passwordEncoder.encode("1234"));
            superAdmin.setRole("SUPER_ADMIN");
            utilisateurRepository.save(superAdmin);
            System.out.println("✅ Compte SUPER_ADMIN ajouté !");
        } catch (Exception e) {
            System.out.println("⏩ Le compte SUPER_ADMIN existe déjà, on passe.");
        }

        System.out.println("🏁 Vérification des comptes terminée !");
    }
}