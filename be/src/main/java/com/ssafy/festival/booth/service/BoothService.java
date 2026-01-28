package com.ssafy.festival.booth.service;

import com.ssafy.festival.booth.domain.Booth;
import com.ssafy.festival.booth.domain.BoothCategory;
import com.ssafy.festival.booth.domain.BoothItem;
import com.ssafy.festival.booth.dto.BoothDetailResponse;
import com.ssafy.festival.booth.dto.BoothItemResponse;
import com.ssafy.festival.booth.dto.BoothResponse;
import com.ssafy.festival.booth.repository.BoothItemRepository;
import com.ssafy.festival.booth.repository.BoothRepository;
import com.ssafy.festival.global.exception.CustomException;
import com.ssafy.festival.global.exception.ErrorCode;
import io.micrometer.core.annotation.Timed;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BoothService {

    private final BoothRepository boothRepository;
    private final BoothItemRepository boothItemRepository;

    /**
     * Get booth list by festival ID and optional category
     */
    @Timed(value = "booth.list", description = "Booth list query time")
    public List<BoothResponse> getBooths(Long festivalId, String categoryName) {
        List<Booth> booths;

        if (categoryName != null && !categoryName.isBlank()) {
            try {
                BoothCategory category = BoothCategory.valueOf(categoryName.toUpperCase());
                booths = boothRepository.findByFestivalIdAndBoothCategoryWithTimes(festivalId, category);
            } catch (IllegalArgumentException e) {
                throw new CustomException(ErrorCode.INVALID_CATEGORY);
            }
        } else {
            booths = boothRepository.findByFestivalIdWithTimes(festivalId);
        }

        return booths.stream()
                .map(BoothResponse::from)
                .toList();
    }

    /**
     * Get booth detail by booth ID
     */
    @Timed(value = "booth.detail", description = "Booth detail query time")
    public BoothDetailResponse getBoothDetail(Long festivalId, Long boothId) {
        Booth booth = boothRepository.findByIdAndFestivalIdWithTimes(boothId, festivalId)
                .orElseThrow(() -> new CustomException(ErrorCode.BOOTH_NOT_FOUND));

        return BoothDetailResponse.from(booth);
    }

    /**
     * Get booth items by booth ID
     */
    @Timed(value = "booth.items", description = "Booth items query time")
    public List<BoothItemResponse> getBoothItems(Long festivalId, Long boothId) {
        boothRepository.findByIdAndFestivalIdWithTimes(boothId, festivalId)
                .orElseThrow(() -> new CustomException(ErrorCode.BOOTH_NOT_FOUND));

        List<BoothItem> items = boothItemRepository.findByBoothId(boothId);

        return items.stream()
                .map(BoothItemResponse::from)
                .toList();
    }
}
