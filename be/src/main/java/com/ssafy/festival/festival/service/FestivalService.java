package com.ssafy.festival.festival.service;

import com.ssafy.festival.festival.dto.*;
import com.ssafy.festival.festival.domain.*;
import com.ssafy.festival.festival.domain.enums.FacilityCategory;
import com.ssafy.festival.festival.domain.enums.ProvinceType;
import com.ssafy.festival.festival.repository.FestivalRepository;
import com.ssafy.festival.festival.repository.ImageRepository;
import com.ssafy.festival.festival.repository.ProgramRepository;
import com.ssafy.festival.festival.repository.ZoneRepository;
import com.ssafy.festival.festival.repository.FacilityRepository;
import com.ssafy.festival.global.exception.CustomException;
import com.ssafy.festival.global.exception.ErrorCode;
import io.micrometer.core.annotation.Timed;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class FestivalService {
    private final FestivalRepository festivalRepository;
    private final ImageRepository imageRepository;
    private final ProgramRepository programRepository;
    private final ZoneRepository zoneRepository;
    private final FacilityRepository facilityRepository;

    @Timed(value = "festival.list", description = "Time taken to fetch festival list")
    public List<FestivalResponse> getFestivalList(ProvinceType province) {
        List<Festival> festivalList = festivalRepository.findByProvince(province);
        return festivalList.stream()
                .map(FestivalResponse::from)
                .toList();
    }

    @Timed(value = "festival.top", description = "Time taken to fetch top N festivals")
    public List<FestivalResponse> getTopFestivals(int limit) {
        List<Festival> festivalList = festivalRepository.findTopFestivals(limit);
        return festivalList.stream()
                .map(FestivalResponse::from)
                .toList();
    }

    @Timed(value = "festival.nearby", description = "Time taken to fetch nearby festivals")
    public List<FestivalResponse> getTopNearbyFestivals(Double latitude, Double longitude, int limit,
            boolean onlyOngoing) {
        List<com.querydsl.core.Tuple> failList = festivalRepository.findNearbyFestivals(latitude, longitude, limit,
                onlyOngoing);
        return failList.stream()
                .map(tuple -> {
                    Festival festival = tuple.get(0, Festival.class);
                    Double distance = tuple.get(1, Double.class);
                    return FestivalResponse.from(festival, distance);
                })
                .toList();
    }

    @Timed(value = "festival.search", description = "Time taken to search festivals")
    public List<FestivalResponse> searchFestivals(String keyword, ProvinceType province, Integer month) {
        List<Festival> festivalList = festivalRepository.searchFestivals(keyword, province, month);
        return festivalList.stream()
                .map(FestivalResponse::from)
                .toList();
    }

    public List<ImageResponse> getFestivalImagesById(Long festivalId) {
        List<Image> imageList = imageRepository.findByFestivalId(festivalId);
        return imageList.stream().map(ImageResponse::from).toList();
    }

    @Timed(value = "festival.detail", description = "Time taken to fetch festival detail")
    public FestivalDetailResponse getFestivalById(Long festivalId) {
        Festival festival = festivalRepository.findById(festivalId)
                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));
        return FestivalDetailResponse.from(festival);
    }

    @Timed(value = "festival.program", description = "Time taken to fetch festival programs")
    public List<FestivalProgramResponse> getFestivalProgramById(Long festivalId, LocalDate date) {
        Sort programSort = Sort.by(
                Sort.Order.asc("startTime"),
                Sort.Order.asc("name"));
        List<Program> programList;
        if (date == null)
            date = LocalDate.now(ZoneId.of("Asia/Seoul"));
        programList = programRepository.findByFestivalIdAndDate(festivalId, date, programSort);

        return programList.stream()
                .map(FestivalProgramResponse::from)
                .toList();
    }

    @Timed(value = "festival.zones", description = "Time taken to fetch festival zones")
    public List<FestivalZoneResponse> getFestivalZonesById(Long festivalId) {
        List<Zone> zoneList = zoneRepository.findByIdWithSpots(festivalId);
        return zoneList.stream()
                .map(FestivalZoneResponse::from)
                .toList();
    }

    @Timed(value = "festival.facilities", description = "Time taken to fetch festival facilities")
    public List<FestivalFacilityResponse> getFestivalFacilitiesById(Long festivalId, FacilityCategory category) {
        List<Facility> facilityList;
        if (category != null)
            facilityList = facilityRepository.findByFestivalIdAndCategory(festivalId, category);
        else
            facilityList = facilityRepository.findByFestivalId(festivalId);
        return facilityList.stream()
                .map(FestivalFacilityResponse::from)
                .toList();
    }
}
