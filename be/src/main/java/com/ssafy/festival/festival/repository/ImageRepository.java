package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.model.Image;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ImageRepository extends JpaRepository<Image, Long> {
    List<Image> findByFestivalId(Long festivalId);
}
