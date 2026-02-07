package com.ssafy.festival.festival.service;

import com.querydsl.core.Tuple;
import com.ssafy.festival.ai.dto.AiProgramDto;
import com.ssafy.festival.config.WeatherProperties;
import com.ssafy.festival.festival.domain.*;
import com.ssafy.festival.festival.domain.enums.*;
import com.ssafy.festival.festival.dto.*;
import com.ssafy.festival.festival.repository.*;
import com.ssafy.festival.global.exception.CustomException;
import com.ssafy.festival.global.exception.ErrorCode;
import io.micrometer.core.annotation.Timed;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class FestivalService {
        private final FestivalRepository festivalRepository;
        private final ProgramRepository programRepository;
        private final ZoneRepository zoneRepository;
        private final FacilityRepository facilityRepository;
        private final com.ssafy.festival.booth.repository.BoothRepository boothRepository;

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
                List<Tuple> failList = festivalRepository.findNearbyFestivals(latitude, longitude,
                                limit,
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

        public void savePrograms(Long festivalId, List<AiProgramDto> programDtos) {
                Festival festival = festivalRepository.findById(festivalId)
                                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));

                List<Program> programs = programDtos.stream()
                                .map(dto -> {
                                        Program.ProgramBuilder programBuilder = Program.builder()
                                                        .festival(festival)
                                                        .name(dto.title())
                                                        .description(dto.description())
                                                        .allDay(dto.allDay())
                                                        .location(dto.location());

                                        if (dto.date() != null && !dto.date().isEmpty()) {
                                                programBuilder.date(LocalDate.parse(dto.date(),
                                                                DateTimeFormatter.ofPattern("yyyy-MM-dd")));
                                        }

                                        if (dto.startTime() != null && !dto.startTime().isEmpty()) {
                                                String timeStr = dto.startTime().length() == 5
                                                                ? dto.startTime() + ":00"
                                                                : dto.startTime();
                                                programBuilder.startTime(LocalTime.parse(timeStr,
                                                                DateTimeFormatter.ofPattern("HH:mm:ss")));
                                        }

                                        if (dto.endTime() != null && !dto.endTime().isEmpty()) {
                                                String timeStr = dto.endTime().length() == 5
                                                                ? dto.endTime() + ":00"
                                                                : dto.endTime();
                                                programBuilder.endTime(LocalTime.parse(timeStr,
                                                                DateTimeFormatter.ofPattern("HH:mm:ss")));
                                        }

                                        return programBuilder.build();
                                })
                                .toList();

                programRepository.saveAll(programs);
        }

        @Transactional
        @Timed(value = "festival.createZones", description = "Time taken to create festival zones")
        public void createFestivalZonesById(Long festivalId, List<FestivalZoneCreateRequest> request) {

                Festival festival = festivalRepository.findById(festivalId)
                                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));

                List<Zone> zoneList = request.stream()
                                .map(req -> {
                                        Zone zone = Zone.builder()
                                                        .festival(festival)
                                                        .name(req.name())
                                                        .description(req.description())
                                                        .color(req.color())
                                                        .build();

                                        req.spots().stream()
                                                        .map(FestivalSpotCreateRequest::toEntity)
                                                        .forEach(zone::addSpot);

                                        festival.addZone(zone);
                                        return zone;
                                })
                                .toList();

                zoneRepository.saveAll(zoneList);
        }

        @Transactional
        @Timed(value = "festival.modifyZoneSpots", description = "Time taken to modify festival zone spots")
        public void modifyFestivalZoneSpotsByZoneId(Long festivalId, Long zoneId,
                        List<FestivalZoneModifyRequest> request) {
                Zone zone = zoneRepository.findById(zoneId)
                                .orElseThrow(() -> new CustomException(ErrorCode.ZONE_NOT_FOUND));
                if (!zone.getFestival().getId().equals(festivalId)) {
                        throw new CustomException(ErrorCode.ZONE_NOT_BELONG_TO_FESTIVAL);
                }
                // 기존의 스팟들 삭제
                zone.getSpots().clear();
                // 새로운 스팟들 추가
                for (FestivalZoneModifyRequest spotRequest : request) {
                        zone.addSpot(
                                        Spot.builder()
                                                        .longitude(spotRequest.longitude())
                                                        .latitude(spotRequest.latitude())
                                                        .build());
                }
        }

        @Transactional
        @Timed(value = "festival.deleteZones", description = "Time taken to delete festival zones")
        public void deleteFestivalZones(Long festivalId, List<FestivalZoneDeleteRequest> request) {
                Festival festival = festivalRepository.findById(festivalId)
                                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));

                for (FestivalZoneDeleteRequest r : request) {
                        Zone zone = festival.getZones().stream()
                                        .filter(z -> z.getId().equals(r.zoneId()))
                                        .findFirst()
                                        .orElseThrow(() -> new CustomException(ErrorCode.ZONE_NOT_FOUND));

                        // Zone 삭제 전 연결된 부스의 zone을 null로 설정
                        boothRepository.clearZoneFromBooths(zone.getId());

                        festival.getZones().remove(zone);
                }
        }

        @Transactional
        @Timed(value = "festival.createFacilities", description = "Time taken to create festival facilities")
        public void createFestivalFacilities(Long festivalId, List<FestivalFacilityCreateRequest> request) {
                Festival festival = festivalRepository.findById(festivalId)
                                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));

                for (FestivalFacilityCreateRequest req : request) {
                        Facility facility = Facility.builder()
                                        .festival(festival)
                                        .name(req.name())
                                        .category(req.category())
                                        .description(req.description())
                                        .startTime(req.startTime())
                                        .endTime(req.endTime())
                                        .startDate(req.startDate())
                                        .endDate(req.endDate())
                                        .longitude(req.longitude())
                                        .latitude(req.latitude())
                                        .build();

                        festival.addFacility(facility);
                }
        }

        @Transactional
        @Timed(value = "festival.modifyFacility", description = "Time taken to modify festival facility")
        public void modifyFestivalFacility(Long festivalId, Long facilityId, FestivalFacilityModifyRequest request) {
                Facility facility = facilityRepository.findById(facilityId)
                                .orElseThrow(() -> new CustomException(ErrorCode.FACILITY_NOT_FOUND));
                if (!facility.getFestival().getId().equals(festivalId)) {
                        throw new CustomException(ErrorCode.FACILITY_NOT_BELONG_TO_FESTIVAL);
                }

                facility.modify(
                                request.name(),
                                request.category(),
                                request.description(),
                                request.startTime(),
                                request.endTime(),
                                request.startDate(),
                                request.endDate(),
                                request.longitude(),
                                request.latitude());
        }

        @Transactional
        @Timed(value = "festival.deleteFacilities", description = "Time taken to delete festival facilities")
        public void deleteFestivalFacilities(Long festivalId, List<FestivalFacilityDeleteRequest> request) {
                Festival festival = festivalRepository.findById(festivalId)
                                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));
                for (FestivalFacilityDeleteRequest r : request) {
                        Facility facility = festival.getFacilities().stream()
                                        .filter(f -> f.getId().equals(r.facilityId()))
                                        .findFirst()
                                        .orElseThrow(() -> new CustomException(ErrorCode.FACILITY_NOT_FOUND));

                        festival.getFacilities().remove(facility);
                }
        }
}
