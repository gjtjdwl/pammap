package com.ssafy.festival.booth.service;

import com.ssafy.festival.booth.domain.Booth;
import com.ssafy.festival.booth.domain.BoothCategory;
import com.ssafy.festival.booth.dto.BoothDetailResponseDto;
import com.ssafy.festival.booth.dto.BoothResponseDto;
import com.ssafy.festival.booth.repository.BoothRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BoothService {
    private final BoothRepository boothRepository;

    public List<BoothResponseDto> getBooths(Long festivalId, String categoryName) {
        List<Booth> booths;

        // 1. 카테고리 필터링 조건이 있을 경우
        if (categoryName != null && !categoryName.isBlank()) {
            try {
                // 문자열을 Enum 객체로 변환 (예: "FOOD" -> BoothCategory.FOOD)
                BoothCategory category = BoothCategory.valueOf(categoryName.toUpperCase());
                booths = boothRepository.findByFestivalIdAndBoothCategoryWithTimes(festivalId, category);
            } catch (IllegalArgumentException e) {
                // 잘못된 카테고리 이름이 들어온 경우 빈 리스트 반환 (혹은 예외 처리)
                return Collections.emptyList();
            }
        }
        // 2. 카테고리 조건이 없을 경우 전체 조회
        else {
            booths = boothRepository.findByFestivalIdWithTimes(festivalId);
        }

        // DTO 변환 로직 (기존과 동일)
        return booths.stream()
                .map(this::convertToDto)
                .toList();
    }

    private BoothResponseDto convertToDto(Booth booth) {
        return BoothResponseDto.builder()
                .boothId(booth.getId())
                .boothName(booth.getBoothName())
                .description(booth.getDescription())
                .waitingTeams(booth.getWaitingTeams())
                .openTime(booth.getBoothTimes().isEmpty() ? "미정"
                        : booth.getBoothTimes().get(0).getStartDate().toLocalTime().toString())
                .closeTime(booth.getBoothTimes().isEmpty() ? "미정"
                        : booth.getBoothTimes().get(0).getEndDate().toLocalTime().toString())
                .build();
    }


    // 부스 상세 조회
    public BoothDetailResponseDto getBoothDetail(Long festivalId, Long boothId) {
        Booth booth = boothRepository.findByIdAndFestivalIdWithTimes(boothId, festivalId)
                .orElseThrow(() -> new IllegalArgumentException("부스를 찾을 수 없습니다. boothId: " + boothId));

        return convertToDetailDto(booth);
    }

    private BoothDetailResponseDto convertToDetailDto(Booth booth) {
        return BoothDetailResponseDto.builder()
                .boothId(booth.getId())
                .boothName(booth.getBoothName())
                .description(booth.getDescription())
                .locationCode(booth.getLocationCode())
                .waitingTeams(booth.getWaitingTeams())
                .openTime(booth.getBoothTimes().isEmpty() ? "미정"
                        : booth.getBoothTimes().get(0).getStartDate().toLocalTime().toString())
                .closeTime(booth.getBoothTimes().isEmpty() ? "미정"
                        : booth.getBoothTimes().get(0).getEndDate().toLocalTime().toString())
                .build();
    }
}