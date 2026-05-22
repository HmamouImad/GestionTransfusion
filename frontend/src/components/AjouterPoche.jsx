import React, { useState } from 'react';

function AjouterPoche() {
    const [codeBarre, setCodeBarre] = useState('');
    const [datePrelevement, setDatePrelevement] = useState('');
    const [dateExpiration, setDateExpiration] = useState('');
    // On sélectionne le donneur n°1 (A+) par défaut
    const [donneurId, setDonneurId] = useState('1');
    const [message, setMessage] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();

        // On prépare l'objet JSON exactement comme Spring Boot l'attend
        const nouvellePoche = {
            codeBarre: codeBarre,
            datePrelevement: datePrelevement,
            dateExpiration: dateExpiration,
            donneur: {
                id: parseInt(donneurId) // C'est ici qu'on fait le lien avec le donneur existant !
            }
        };

        fetch('http://localhost:8080/api/poches/ajouter', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(nouvellePoche)
        })
        .then(response => {
            if (response.ok) {
                setMessage("✅ SUCCÈS : Poche ajoutée au frigo !");
                setCodeBarre('');
                setDatePrelevement('');
                setDateExpiration('');

                // On rafraîchit la page après 1.5 seconde pour voir les compteurs du stock augmenter
                setTimeout(() => window.location.reload(), 1500);
            } else {
                setMessage("❌ ERREUR : Vérifiez que le code-barres n'existe pas déjà.");
            }
        })
        .catch(error => {
            console.error("Erreur:", error);
            setMessage("❌ ERREUR : Serveur inaccessible.");
        });
    };

    return (
        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#e8f6f3', borderRadius: '8px', border: '1px solid #1abc9c' }}>
            <h3 style={{ color: '#16a085', textAlign: 'center' }}>🩸 Réception d'une nouvelle poche</h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', flexWrap: 'wrap', gap: '15px', marginTop: '20px' }}>

                <div>
                    <label><b>Code Barre :</b></label><br/>
                    <input type="text" value={codeBarre} onChange={(e) => setCodeBarre(e.target.value)} required placeholder="Ex: A-PLUS-999" style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
                </div>

                <div>
                    <label><b>Donneur (Groupe) :</b></label><br/>
                    <select value={donneurId} onChange={(e) => setDonneurId(e.target.value)} style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}>
                        <option value="1">Mohammed Alaoui (A+)</option>
                        <option value="2">Sara Bennani (O-)</option>
                    </select>
                </div>

                <div>
                    <label><b>Date Prélèvement :</b></label><br/>
                    <input type="date" value={datePrelevement} onChange={(e) => setDatePrelevement(e.target.value)} required style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
                </div>

                <div>
                    <label><b>Date Expiration :</b></label><br/>
                    <input type="date" value={dateExpiration} onChange={(e) => setDateExpiration(e.target.value)} required style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
                </div>

                <div style={{ marginTop: '18px' }}>
                    <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#1abc9c', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                        Mettre au frigo
                    </button>
                </div>
            </form>

            {message && <p style={{ textAlign: 'center', marginTop: '15px', fontWeight: 'bold', color: message.includes('SUCCÈS') ? '#27ae60' : '#e74c3c' }}>{message}</p>}
        </div>
    );
}

export default AjouterPoche;