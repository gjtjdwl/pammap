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
        private final SpotRepository spotRepository;
        private final FacilityRepository facilityRepository;
        private final RestTemplate restTemplate;
        private final WeatherProperties weatherProperties;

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

        // 위경도 -> 기상청 격자 좌표 변환
        private WeatherGrid convertToGrid(BigDecimal latitude, BigDecimal longitude) {
                double lat = latitude.doubleValue();
                double lon = longitude.doubleValue();

                double RE = 6371.00877;
                double GRID = 5.0;
                double SLAT1 = 30.0;
                double SLAT2 = 60.0;
                double OLON = 126.0;
                double OLAT = 38.0;
                double XO = 43;
                double YO = 136;

                double DEGRAD = Math.PI / 180.0;
                double re = RE / GRID;
                double slat1 = SLAT1 * DEGRAD;
                double slat2 = SLAT2 * DEGRAD;
                double olon = OLON * DEGRAD;
                double olat = OLAT * DEGRAD;

                double sn = Math.log(Math.cos(slat1) / Math.cos(slat2))
                                / Math.log(
                                                Math.tan(Math.PI * 0.25 + slat2 * 0.5)
                                                                / Math.tan(Math.PI * 0.25 + slat1 * 0.5));

                double sf = Math.pow(Math.tan(Math.PI * 0.25 + slat1 * 0.5), sn)
                                * Math.cos(slat1) / sn;

                double ro = re * sf
                                / Math.pow(Math.tan(Math.PI * 0.25 + olat * 0.5), sn);

                double ra = re * sf
                                / Math.pow(Math.tan(Math.PI * 0.25 + lat * DEGRAD * 0.5), sn);

                double theta = lon * DEGRAD - olon;
                if (theta > Math.PI)
                        theta -= 2.0 * Math.PI;
                if (theta < -Math.PI)
                        theta += 2.0 * Math.PI;
                theta *= sn;

                int x = (int) Math.floor(ra * Math.sin(theta) + XO + 0.5);
                int y = (int) Math.floor(ro - ra * Math.cos(theta) + YO + 0.5);

                return new WeatherGrid(x, y);
        }

        // 초단기 실황
        @Timed(value = "festival.weather.now", description = "Time taken to fetch current festival weather")
        public FestivalNowWeatherResponse getCurrentFestivalWeather(
                        Long festivalId,
                        LocalDateTime requestTime) {
                Festival festival = festivalRepository.findById(festivalId)
                                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));

                WeatherGrid grid = convertToGrid(
                                festival.getLatitude(),
                                festival.getLongitude());

                int nx = grid.x();
                int ny = grid.y();

                // ===============================
                // 초단기실황 base_time 계산
                // ===============================

                LocalDateTime ultraBase;

                if (requestTime.getMinute() < 15) {
                        // 아직 현재 정각 데이터가 안정적으로 제공되지 않은 구간
                        ultraBase = requestTime.minusHours(1)
                                        .withMinute(0)
                                        .withSecond(0)
                                        .withNano(0);
                } else {
                        // 현재 정각 데이터 사용 가능
                        ultraBase = requestTime
                                        .withMinute(0)
                                        .withSecond(0)
                                        .withNano(0);
                }

                String ultraBaseDate = ultraBase.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
                String ultraBaseTime = ultraBase.format(DateTimeFormatter.ofPattern("HHmm"));

                String url = UriComponentsBuilder
                                .fromHttpUrl(weatherProperties.getBaseUrl() + "/getUltraSrtNcst")
                                .queryParam("serviceKey", weatherProperties.getApiKey())
                                .queryParam("numOfRows", 100)
                                .queryParam("pageNo", 1)
                                .queryParam("dataType", "JSON")
                                .queryParam("base_date", ultraBaseDate)
                                .queryParam("base_time", ultraBaseTime)
                                .queryParam("nx", nx)
                                .queryParam("ny", ny)
                                .build()
                                .toUriString();

                Map<String, Object> response = restTemplate.getForObject(url, Map.class);

                Map<String, Object> responseMap = (Map<String, Object>) response.get("response");

                Map<String, Object> body = (Map<String, Object>) responseMap.get("body");

                Map<String, Object> items = (Map<String, Object>) body.get("items");

                List<Map<String, Object>> itemList = (List<Map<String, Object>>) items.get("item");

                Map<String, String> valueMap = new HashMap<>();

                for (Map<String, Object> item : itemList) {
                        valueMap.put(
                                        item.get("category").toString(),
                                        item.get("obsrValue").toString());
                }

                return new FestivalNowWeatherResponse(
                                LocalDateTime.now(ZoneId.of("Asia/Seoul")),
                                Double.parseDouble(valueMap.get("T1H")),
                                Integer.parseInt(valueMap.get("REH")),
                                PrecipitationType.fromKma(valueMap.get("PTY")),
                                valueMap.get("RN1"),
                                Double.parseDouble(valueMap.get("WSD")));
        }

        // 단기 예보
        @Timed(value = "festival.weather.forecast", description = "Time taken to fetch future festival weather")
        public List<FestivalFutureWeatherResponse> getFutureFestivalWeather(
                        Long festivalId,
                        LocalDateTime requestTime) {
                Festival festival = festivalRepository.findById(festivalId)
                                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));

                WeatherGrid grid = convertToGrid(
                                festival.getLatitude(),
                                festival.getLongitude());

                int nx = grid.x();
                int ny = grid.y();

                // ===============================
                // 단기예보 base_time 계산
                // ===============================

                int[] VILAGE_BASE_HOURS = { 2, 5, 8, 11, 14, 17, 20, 23 };

                LocalDateTime vilageBase = null;

                for (int i = VILAGE_BASE_HOURS.length - 1; i >= 0; i--) {
                        LocalDateTime candidate = requestTime
                                        .withHour(VILAGE_BASE_HOURS[i])
                                        .withMinute(0)
                                        .withSecond(0)
                                        .withNano(0);

                        if (!candidate.isAfter(requestTime)) {
                                vilageBase = candidate;
                                break;
                        }
                }

                // 자정 이전(00~01시) 처리
                if (vilageBase == null) {
                        vilageBase = requestTime.minusDays(1)
                                        .withHour(23)
                                        .withMinute(0)
                                        .withSecond(0)
                                        .withNano(0);
                }

                String vilageBaseDate = vilageBase.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
                String vilageBaseTime = vilageBase.format(DateTimeFormatter.ofPattern("HHmm"));

                String url = UriComponentsBuilder
                                .fromHttpUrl(weatherProperties.getBaseUrl() + "/getVilageFcst")
                                .queryParam("serviceKey", weatherProperties.getApiKey())
                                .queryParam("numOfRows", 500)
                                .queryParam("pageNo", 1)
                                .queryParam("dataType", "JSON")
                                .queryParam("base_date", vilageBaseDate)
                                .queryParam("base_time", vilageBaseTime)
                                .queryParam("nx", nx)
                                .queryParam("ny", ny)
                                .build()
                                .toUriString();

                Map<String, Object> response = restTemplate.getForObject(url, Map.class);

                Map<String, Object> body = (Map<String, Object>) ((Map<String, Object>) response.get("response"))
                                .get("body");

                List<Map<String, Object>> items = (List<Map<String, Object>>) ((Map<String, Object>) body.get("items"))
                                .get("item");

                // 시간별 category 맵 구성
                Map<LocalDateTime, Map<String, String>> forecastMap = new HashMap<>();

                for (Map<String, Object> item : items) {
                        LocalDateTime fcstTime = LocalDateTime.of(
                                        LocalDate.parse(item.get("fcstDate").toString(),
                                                        DateTimeFormatter.BASIC_ISO_DATE),
                                        LocalTime.parse(item.get("fcstTime").toString(),
                                                        DateTimeFormatter.ofPattern("HHmm")));

                        forecastMap
                                        .computeIfAbsent(fcstTime, k -> new HashMap<>())
                                        .put(
                                                        item.get("category").toString(),
                                                        item.get("fcstValue").toString());
                }

                // 다음 정각부터 23시까지
                LocalDateTime startTime = requestTime
                                .withMinute(0)
                                .withSecond(0)
                                .withNano(0)
                                .plusHours(1);

                LocalDateTime endTime = requestTime
                                .toLocalDate()
                                .atTime(23, 0);

                List<FestivalFutureWeatherResponse> result = new ArrayList<>();

                for (LocalDateTime time = startTime; !time.isAfter(endTime); time = time.plusHours(1)) {

                        Map<String, String> valueMap = forecastMap.get(time);
                        if (valueMap == null) {
                                continue; // 해당 시간 예보 없으면 스킵
                        }

                        result.add(new FestivalFutureWeatherResponse(
                                        time,
                                        Double.parseDouble(valueMap.get("TMP")),
                                        Integer.parseInt(valueMap.get("REH")),
                                        SkyStatus.fromKma(valueMap.get("SKY")),
                                        Double.parseDouble(valueMap.get("POP")),
                                        valueMap.get("PCP"),
                                        valueMap.get("SNO"),
                                        PrecipitationType.fromKma(valueMap.get("PTY")),
                                        Double.parseDouble(valueMap.get("WSD"))));
                }
                return result;
        }

        public void savePrograms(Long festivalId, List<AiProgramDto> programDtos) {
                Festival festival = festivalRepository.findById(festivalId)
                                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));

                List<Program> programs = programDtos.stream()
                                .map(dto -> {
                                        Program.ProgramBuilder programBuilder = Program.builder()
                                                        .festival(festival)
                                                        .name(dto.name())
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
