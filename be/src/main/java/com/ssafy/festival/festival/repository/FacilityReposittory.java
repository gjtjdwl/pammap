package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.model.Facility;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface FacilityReposittory extends JpaRepository <Facility, Long>{
    @Query("""
    select f from Facility f
    where f.festival.id = :festivalId
    """)
    List<Facility> findByName(Long festivalId);
}
