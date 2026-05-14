package com.example.GestionTransfusion.services;

import com.example.GestionTransfusion.entities.Transfusion;
import com.example.GestionTransfusion.repositories.PocheSangRepository;
import com.example.GestionTransfusion.repositories.TransfusionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class TransfusionService {

    // On connecte le service à la base de données via les Repositories
    @Autowired
    private TransfusionRepository transfusionRepository;

    @Autowired
    private PocheSangRepository pocheSangRepository;

    // Règle métier critique (Mission 5) : Vérifier la compatibilité donneur/receveur
    public boolean verifierCompatibilite(String groupeDonneur, String groupeReceveur) {

        // Nettoyage des chaînes pour éviter les erreurs (ex: "A+ " devient "A+")
        groupeDonneur = groupeDonneur.trim().toUpperCase();
        groupeReceveur = groupeReceveur.trim().toUpperCase();

        // Le donneur universel (Donne à tout le monde)
        if (groupeDonneur.equals("O-")) {
            return true;
        }

        // Le receveur universel (Reçoit de tout le monde)
        if (groupeReceveur.equals("AB+")) {
            return true;
        }

        // Règles spécifiques par groupe
        switch (groupeReceveur) {
            case "A+":
                return groupeDonneur.equals("A+") || groupeDonneur.equals("A-") || groupeDonneur.equals("O+");
            case "A-":
                return groupeDonneur.equals("A-");
            case "B+":
                return groupeDonneur.equals("B+") || groupeDonneur.equals("B-") || groupeDonneur.equals("O+");
            case "B-":
                return groupeDonneur.equals("B-");
            case "AB-":
                return groupeDonneur.equals("AB-") || groupeDonneur.equals("A-") || groupeDonneur.equals("B-");
            case "O+":
                return groupeDonneur.equals("O+");
            default:
                // Si aucune règle n'est respectée (ou si c'est le même groupe)
                return groupeDonneur.equals(groupeReceveur);
        }
    }

    // L'action finale de la Mission 5 : Valider et enregistrer la transfusion
    public Transfusion enregistrerTransfusion(Transfusion transfusion) {

        // 1. On récupère les groupes sanguins de la poche et du patient
        String groupeDonneur = transfusion.getPocheSang().getDonneur().getGroupeSanguin();
        String groupeReceveur = transfusion.getPatient().getGroupeSanguin();

        // 2. On passe la barrière de sécurité stricte
        if (!verifierCompatibilite(groupeDonneur, groupeReceveur)) {
            throw new RuntimeException("DANGER : Transfusion annulée. Groupes sanguins incompatibles !");
        }

        // 3. Si c'est compatible, on change le statut de la poche pour la sortir du stock
        transfusion.getPocheSang().setStatut("TRANSFUSEE");
        pocheSangRepository.save(transfusion.getPocheSang());

        // 4. On enregistre la transfusion dans l'historique de l'hôpital
        return transfusionRepository.save(transfusion);
    }
}