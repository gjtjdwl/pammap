package com.ssafy.festival.search.service;

import com.ssafy.festival.booth.domain.Booth;
import com.ssafy.festival.booth.domain.BoothCategory;
import com.ssafy.festival.booth.repository.BoothRepository;
import com.ssafy.festival.festival.domain.Facility;
import com.ssafy.festival.festival.domain.enums.FacilityCategory;
import com.ssafy.festival.festival.repository.FacilityRepository;
import com.ssafy.festival.search.dto.SearchResponse;
import io.micrometer.core.annotation.Timed;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SearchService {

    private final BoothRepository boothRepository;
    private final FacilityRepository facilityRepository;

    // 편의시설 키워드 Map
    private static final Map<String, FacilityCategory> FACILITY_KEYWORD_MAP = new HashMap<>();

    // 부스 카테고리 키워드 Map
    private static final Map<String, BoothCategory> BOOTH_KEYWORD_MAP = new HashMap<>();

    static {
        // 편의시설 매핑
        addFacilityMapping(FacilityCategory.TOILET, "화장실", "wc", "toilet");
        addFacilityMapping(FacilityCategory.PARKING, "주차장", "주차", "parking");
        addFacilityMapping(FacilityCategory.REST_AREA, "쉼터", "휴게실", "휴식", "휴게소", "유아쉼터", "유아휴게소");
        addFacilityMapping(FacilityCategory.INFORMATION_CENTER, "안내소", "안내", "상황");
        addFacilityMapping(FacilityCategory.FIRST_AID, "의무실", "병원", "약국", "응급", "구급", "의료", "진료");
        addFacilityMapping(FacilityCategory.WHEELCHAIR_RENTAL, "휠체어", "휠체어대여");
        addFacilityMapping(FacilityCategory.NURSING_ROOM, "수유실", "수유");
        addFacilityMapping(FacilityCategory.OTHERS, "매표소", "티켓", "입장권", "표");

        // 부스 매핑
        addBoothMapping(BoothCategory.FOOD, "음식", "푸드", "간식");
        addBoothMapping(BoothCategory.EXPERIENCE, "체험");
        addBoothMapping(BoothCategory.MARKET, "상품", "마켓");
    }

    private static void addFacilityMapping(FacilityCategory category, String... keywords) {
        for (String k : keywords)
            FACILITY_KEYWORD_MAP.put(k, category);
    }

    private static void addBoothMapping(BoothCategory category, String... keywords) {
        for (String k : keywords)
            BOOTH_KEYWORD_MAP.put(k, category);
    }

    // 메인 검색
    @Timed(value = "festival.search", description = "Time taken to search festivals")
    public List<SearchResponse> search(Long festivalId, String keyword) {
        if (keyword == null || keyword.isBlank())
            return Collections.emptyList();

        String cleanKeyword = keyword.trim();
        List<SearchResponse> results = new ArrayList<>();

        // 부스 검색 판단
        BoothCategory boothCategory = BOOTH_KEYWORD_MAP.get(cleanKeyword);

        List<Booth> booths = boothRepository.searchByKeyword(
                festivalId,
                boothCategory != null ? null : cleanKeyword,
                boothCategory,
                null);

        // 편의시설 검색 판단
        FacilityCategory facilityCategory = FACILITY_KEYWORD_MAP.get(cleanKeyword);
        List<Facility> facilities;

        if (facilityCategory != null) {
            facilities = facilityRepository.findByFestivalIdAndCategory(festivalId, facilityCategory);
        } else {
            facilities = facilityRepository.searchByKeyword(festivalId, cleanKeyword);
        }
        results.addAll(booths.stream().map(SearchResponse::from).toList());
        results.addAll(facilities.stream().map(SearchResponse::from).toList());

        return results;
    }
}