package com.example.GestionTransfusion.repositories;

import com.example.GestionTransfusion.entities.PocheSang;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PocheSangRepository extends JpaRepository<PocheSang, Long> {

    @Query("SELECT p.donneur.groupeSanguin, COUNT(p) FROM PocheSang p WHERE p.statut = 'EN_STOCK' GROUP BY p.donneur.groupeSanguin")
    List<Object[]> countStockByGroupeSanguin();

    long countByStatut(String statut);

    List<PocheSang> findByStatut(String statut);

    // LA NOUVELLE LIGNE : Pour trouver précisément les poches d'un groupe spécifique dans le frigo !
    List<PocheSang> findByGroupeSanguinAndStatut(String groupeSanguin, String statut);
}