package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.model.Festival;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FestivalRepository extends JpaRepository<Festival, Long> {
}
