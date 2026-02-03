package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.domain.Spot;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpotRepository extends JpaRepository<Spot, Long> {
}
