package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.domain.Program;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ProgramRepository extends JpaRepository<Program, Long> {
    List<Program> findByFestivalIdOrderByStartTime(Long festivalId);
    List<Program> findByFestivalIdAndDateOrderByStartTime(Long festivalId, LocalDate date);
}
