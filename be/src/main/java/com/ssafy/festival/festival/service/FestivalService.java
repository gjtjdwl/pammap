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
                .map(FestivalResponse::fromEntity)
                .toList();
    }

    public List<ImageResponse> getFestivalImagesById(Long festivalId) {
        List<Image> imageList = imageRepository.findByFestivalId(festivalId);
        return imageList.stream().map(ImageResponse::fromEntity).toList();
    }

    @Timed(value = "festival.detail", description = "Time taken to fetch festival detail")
    public FestivalDetailResponse getFestivalById(Long festivalId) {
        Festival festival = festivalRepository.findById(festivalId)
                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));
        return FestivalDetailResponse.fromEntity(festival);
    }

    @Timed(value = "festival.program", description = "Time taken to fetch festival programs")
    public List<FestivalProgramResponse> getFestivalProgramById(Long festivalId, LocalDate date) {
        Sort programSort = Sort.by(
                Sort.Order.asc( "startTime"),
                Sort.Order.asc("title")
        );
        List<Program> programList;
        if (date != null)
            programList = programRepository.findByFestivalIdAndDate(festivalId, date, programSort);
        else
            programList = programRepository.findByFestivalId(festivalId, programSort);

        return programList.stream()
                .map(FestivalProgramResponse::fromEntity)
                .toList();
    }

    @Timed(value = "festival.zones", description = "Time taken to fetch festival zones")
    public List<FestivalZoneResponse> getFestivalZonesById(Long festivalId) {
        List<Zone> zoneList = zoneRepository.findByIdWithSpots(festivalId);
        return zoneList.stream()
                .map(FestivalZoneResponse::fromEntity)
                .toList();
    }

    @Timed(value = "festival.facilities", description = "Time taken to fetch festival facilities")
    public List<FestivalFacilityResponse> getFestivalFacillitiesById(Long festivalId, FacilityCategory category) {
        List<Facility> facilityList;
        if (category != null)
            facilityList = facilityRepository.findByFestivalIdAndCategory(festivalId, category);
        else
            facilityList = facilityRepository.findByFestivalId(festivalId);
        return facilityList.stream()
                .map(FestivalFacilityResponse::fromEntity)
                .toList();
    }
}
