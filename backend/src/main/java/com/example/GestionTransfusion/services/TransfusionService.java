package com.example.GestionTransfusion.services;

import com.example.GestionTransfusion.entities.Patient;
import com.example.GestionTransfusion.entities.PocheSang;
import com.example.GestionTransfusion.entities.Transfusion;
import com.example.GestionTransfusion.entities.Utilisateur;
import com.example.GestionTransfusion.repositories.PatientRepository;
import com.example.GestionTransfusion.repositories.PocheSangRepository;
import com.example.GestionTransfusion.repositories.TransfusionRepository;
import com.example.GestionTransfusion.repositories.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TransfusionService {

    @Autowired
    private TransfusionRepository transfusionRepository;

    @Autowired
    private PocheSangRepository pocheSangRepository;

    @Autowired
    private PatientRepository patientRepository;

    // On ajoute l'accès à la table des médecins/utilisateurs
    @Autowired
    private UtilisateurRepository utilisateurRepository;

    // Règle métier critique : Vérifier la compatibilité donneur/receveur
    public boolean verifierCompatibilite(String groupeDonneur, String groupeReceveur) {
        groupeDonneur = groupeDonneur.trim().toUpperCase();
        groupeReceveur = groupeReceveur.trim().toUpperCase();

        if (groupeDonneur.equals("O-")) return true;
        if (groupeReceveur.equals("AB+")) return true;

        switch (groupeReceveur) {
            case "A+": return groupeDonneur.equals("A+") || groupeDonneur.equals("A-") || groupeDonneur.equals("O+");
            case "A-": return groupeDonneur.equals("A-");
            case "B+": return groupeDonneur.equals("B+") || groupeDonneur.equals("B-") || groupeDonneur.equals("O+");
            case "B-": return groupeDonneur.equals("B-");
            case "AB-": return groupeDonneur.equals("AB-") || groupeDonneur.equals("A-") || groupeDonneur.equals("B-");
            case "O+": return groupeDonneur.equals("O+");
            default: return groupeDonneur.equals(groupeReceveur);
        }
    }

    // L'action finale : Valider et enregistrer la transfusion
    public Transfusion enregistrerTransfusion(Transfusion transfusion) {
        String groupeDonneur = transfusion.getPocheSang().getDonneur().getGroupeSanguin();
        String groupeReceveur = transfusion.getPatient().getGroupeSanguin();

        if (!verifierCompatibilite(groupeDonneur, groupeReceveur)) {
            throw new RuntimeException("DANGER : Transfusion annulée. Groupes sanguins incompatibles !");
        }

        transfusion.getPocheSang().setStatut("TRANSFUSEE");
        pocheSangRepository.save(transfusion.getPocheSang());

        return transfusionRepository.save(transfusion);
    }

    // La méthode appelée par React quand on clique sur le bouton
    public String traiterDemandeTransfusion(Long patientId, int nombrePoches) {

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient introuvable"));

        List<PocheSang> pochesDispo = pocheSangRepository.findByStatut("EN_STOCK");
        int pochesTrouvees = 0;

        for (PocheSang poche : pochesDispo) {
            if (pochesTrouvees >= nombrePoches) break;

            String groupePoche = poche.getDonneur().getGroupeSanguin();

            if (verifierCompatibilite(groupePoche, patient.getGroupeSanguin())) {

                Transfusion t = new Transfusion();
                t.setPatient(patient);
                t.setPocheSang(poche);

                // La bonne date avec le bon format
                t.setDateTransfusion(LocalDateTime.now());

                // On cherche un médecin pour ne pas bloquer la base de données
                List<Utilisateur> medecins = utilisateurRepository.findAll();
                if (!medecins.isEmpty()) {
                    t.setMedecin(medecins.get(0));
                }

                enregistrerTransfusion(t);
                pochesTrouvees++;
            }
        }

        if (pochesTrouvees == 0) {
            return "ÉCHEC : Aucun sang compatible en stock pour " + patient.getNom() + " (" + patient.getGroupeSanguin() + ").";
        } else if (pochesTrouvees < nombrePoches) {
            return "PARTIEL : Seulement " + pochesTrouvees + " poche(s) trouvée(s) et transfusée(s) sur " + nombrePoches + " demandées.";
        } else {
            return "SUCCÈS : " + nombrePoches + " poche(s) transfusée(s) avec succès pour " + patient.getNom() + " !";
        }
    }
    public java.util.List<com.example.GestionTransfusion.entities.Transfusion> obtenirHistorique() {
        return transfusionRepository.findAll();
    }
}