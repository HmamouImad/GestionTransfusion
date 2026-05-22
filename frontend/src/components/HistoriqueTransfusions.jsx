import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function HistoriqueTransfusions() {
    const [transfusions, setTransfusions] = useState([]);

    useEffect(() => {
        fetch('http://localhost:8080/api/transfusions')
            .then(response => {
                if (!response.ok) throw new Error("Erreur serveur");
                return response.json();
            })
            .then(data => {
                if (Array.isArray(data)) {
                    const historiquesValides = data.filter(t => t.statut === 'VALIDÉE');
                    historiquesValides.sort((a, b) => b.id - a.id);
                    setTransfusions(historiquesValides);
                } else {
                    setTransfusions([]);
                }
            })
            .catch(error => {
                console.error("Erreur de récupération :", error);
                setTransfusions([]);
            });
    }, []);

    // 🖨️ LA MAGIE DU PDF COMMENCE ICI
    const genererBonPDF = (transfusion) => {
        const doc = new jsPDF();

        // En-tête de l'hôpital
        doc.setFontSize(22);
        doc.setTextColor(192, 57, 43); // Rouge foncé
        doc.text("CHU Hassan II - Fès", 105, 20, { align: "center" });

        doc.setFontSize(14);
        doc.setTextColor(44, 62, 80); // Bleu nuit
        doc.text("Centre de Transfusion Sanguine (CTS)", 105, 30, { align: "center" });

        // Titre du document
        doc.setFontSize(18);
        doc.text("BON DE TRANSFUSION SANGUINE", 105, 45, { align: "center" });
        doc.line(60, 48, 150, 48); // Petite ligne de soulignement

        // Informations générales
        doc.setFontSize(12);
        doc.text(`Numéro de dossier : #${transfusion.id}`, 20, 65);
        const dateAffichage = transfusion.dateTransfusion ? transfusion.dateTransfusion.replace('T', ' ').substring(0, 16) : 'N/A';
        doc.text(`Date et Heure : ${dateAffichage}`, 20, 75);
        doc.text(`Service demandeur : ${transfusion.service || 'Urgences'}`, 20, 85);
        doc.text(`Médecin responsable : ${transfusion.medecin ? transfusion.medecin.nom : 'Non spécifié'}`, 20, 95);

        // 💡 CORRECTION ICI : Utilisation de autoTable(doc, { ... })
        autoTable(doc, {
            startY: 110,
            head: [['Informations Patient', 'Informations Produit Sanguin']],
            body: [
                [
                    `Nom : ${transfusion.patient ? transfusion.patient.nom.toUpperCase() : 'N/A'}\nPrénom : ${transfusion.patient ? transfusion.patient.prenom : 'N/A'}\nGroupe Sanguin : ${transfusion.patient ? transfusion.patient.groupeSanguin : 'N/A'}`,
                    `Type : ${transfusion.typeProduit || 'Concentré de globules rouges'}\nCode-Barres Poche : ${transfusion.pocheSang ? transfusion.pocheSang.codeBarre : 'N/A'}\nGroupe de la poche : ${transfusion.pocheSang ? transfusion.pocheSang.groupeSanguin : 'N/A'}`
                ]
            ],
            theme: 'grid',
            headStyles: { fillColor: [52, 73, 94], halign: 'center' },
            styles: { fontSize: 11, cellPadding: 5, valign: 'middle' }
        });

        // Signature et validation
        doc.setFontSize(10);
        doc.setTextColor(127, 140, 141);
        doc.text("Signature du médecin transfuseur :", 20, doc.lastAutoTable.finalY + 20);
        doc.text("Cachet du CTS :", 140, doc.lastAutoTable.finalY + 20);

        // Bas de page
        doc.setFontSize(8);
        doc.text("Document généré automatiquement par le Système de Gestion des Transfusions.", 105, 280, { align: "center" });

        // Lancement du téléchargement !
        doc.save(`Bon_Transfusion_${transfusion.patient ? transfusion.patient.nom : 'Patient'}_ID${transfusion.id}.pdf`);
    };

    return (
        <div style={{ marginTop: '50px', padding: '20px', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
            <h3 style={{ color: '#2c3e50', textAlign: 'center' }}>
                📜 Historique des Transfusions Effectuées
            </h3>

            {transfusions.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#7f8c8d' }}>Aucune transfusion enregistrée pour le moment.</p>
            ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px', backgroundColor: 'white', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#34495e', color: 'white', textAlign: 'center' }}>
                            <th style={{ padding: '12px' }}>ID</th>
                            <th style={{ padding: '12px' }}>Date & Heure</th>
                            <th style={{ padding: '12px' }}>Patient Receveur</th>
                            <th style={{ padding: '12px' }}>Poche(s) Utilisée(s)</th>
                            <th style={{ padding: '12px' }}>Médecin Responsable</th>
                            <th style={{ padding: '12px' }}>Document</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transfusions.map(t => (
                            <tr key={t.id} style={{ borderBottom: '1px solid #ddd', textAlign: 'center' }}>
                                <td style={{ padding: '12px' }}><b>#{t.id}</b></td>
                                <td style={{ padding: '12px' }}>{t.dateTransfusion ? t.dateTransfusion.replace('T', ' ').substring(0, 16) : 'N/A'}</td>

                                <td style={{ padding: '12px' }}>
                                    {t.patient ? (
                                        <>
                                            {t.patient.nom} {t.patient.prenom} <br/>
                                            <span style={{ color: '#c0392b', fontWeight: 'bold' }}>({t.patient.groupeSanguin})</span>
                                        </>
                                    ) : 'Patient inconnu'}
                                </td>

                                <td style={{ padding: '12px' }}>
                                    {t.pocheSang ? (
                                        <>
                                            Code: {t.pocheSang.codeBarre} <br/>
                                            <span style={{ color: '#c0392b', fontWeight: 'bold' }}>({t.pocheSang.groupeSanguin})</span>
                                        </>
                                    ) : <span style={{ color: '#e67e22', fontStyle: 'italic' }}>Non tracée</span>}
                                </td>

                                <td style={{ padding: '12px' }}>{t.medecin ? t.medecin.nom : 'Système'}</td>

                                <td style={{ padding: '12px' }}>
                                    <button
                                        onClick={() => genererBonPDF(t)}
                                        style={{
                                            backgroundColor: '#2980b9', color: 'white', border: 'none',
                                            padding: '8px 15px', borderRadius: '4px', cursor: 'pointer',
                                            fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px',
                                            margin: '0 auto'
                                        }}
                                    >
                                        🖨️ Bon PDF
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default HistoriqueTransfusions;