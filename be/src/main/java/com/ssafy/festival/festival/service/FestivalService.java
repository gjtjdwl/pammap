package com.ssafy.festival.festival.service;

import com.ssafy.festival.config.WeatherProperties;
import com.ssafy.festival.festival.domain.enums.PrecipitationType;
import com.ssafy.festival.festival.domain.enums.SkyStatus;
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
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class FestivalService {
    private final FestivalRepository festivalRepository;
    private final ImageRepository imageRepository;
    private final ProgramRepository programRepository;
    private final ZoneRepository zoneRepository;
    private final FacilityRepository facilityRepository;
    private final WeatherProperties weatherProperties;
    private final RestTemplate restTemplate = new RestTemplate();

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
                Sort.Order.asc("name")
        );
        List<Program> programList;
        programList = programRepository.findByFestivalIdAndDate(festivalId, date, programSort);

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
    public List<FestivalFacilityResponse> getFestivalFacilitiesById(Long festivalId, FacilityCategory category) {
        List<Facility> facilityList;
        if (category != null)
            facilityList = facilityRepository.findByFestivalIdAndCategory(festivalId, category);
        else
            facilityList = facilityRepository.findByFestivalId(festivalId);
        return facilityList.stream()
                .map(FestivalFacilityResponse::fromEntity)
                .toList();
    }

    public List<FestivalWeatherResponse> getFestivalWeatherByIdAndDate(
            Long festivalId,
            LocalDateTime date
    ) {
        Festival festival = festivalRepository.findById(festivalId)
                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));

        BigDecimal latitude = festival.getLatitude();
        BigDecimal longitude = festival.getLongitude();

        // ===============================
        // 1. 위경도 → 기상청 격자 변환
        // ===============================
        int nx;
        int ny;
        {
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
                            / Math.tan(Math.PI * 0.25 + slat1 * 0.5)
            );

            double sf = Math.pow(Math.tan(Math.PI * 0.25 + slat1 * 0.5), sn)
                    * Math.cos(slat1) / sn;

            double ro = re * sf / Math.pow(Math.tan(Math.PI * 0.25 + olat * 0.5), sn);
            double ra = re * sf / Math.pow(Math.tan(Math.PI * 0.25 + latitude.doubleValue() * DEGRAD * 0.5), sn);

            double theta = longitude.doubleValue() * DEGRAD - olon;
            theta *= sn;

            nx = (int) Math.floor(ra * Math.sin(theta) + XO + 0.5);
            ny = (int) Math.floor(ro - ra * Math.cos(theta) + YO + 0.5);
        }

        // ===============================
        // 2. 시간 기준 (★ 변경)
        // ===============================
        LocalDate targetDate = date.toLocalDate();   // ★ 요청받은 날짜
        LocalDateTime targetStart = date
                .withMinute(0)
                .withSecond(0)
                .withNano(0);

        Map<LocalDateTime, Map<String, String>> bucket = new HashMap<>();

        // ===============================
        // 3. 단기예보 호출 (★ 변경)
        // ===============================
        String baseDate = targetDate.format(DateTimeFormatter.BASIC_ISO_DATE);

        // 단기예보는 "조회 시점 기준" 발표 시각을 써야 함
        LocalTime nowTime = LocalTime.now();
        String baseTime = List.of(
                        "0200", "0500", "0800", "1100",
                        "1400", "1700", "2000", "2300"
                ).stream()
                .filter(t -> nowTime.format(DateTimeFormatter.ofPattern("HHmm")).compareTo(t) >= 0)
                .reduce((a, b) -> b)
                .orElse("2300");

        String url = weatherProperties.getBaseUrl() + "/getVilageFcst"
                + "?serviceKey=" + weatherProperties.getApiKey()
                + "&dataType=JSON"
                + "&numOfRows=1000"
                + "&pageNo=1"
                + "&base_date=" + baseDate
                + "&base_time=" + baseTime
                + "&nx=" + nx
                + "&ny=" + ny;

        WeatherApiResponse response =
                restTemplate.getForObject(url, WeatherApiResponse.class);

        // ===============================
        // 4. 응답 병합 (★ 변경)
        // ===============================
        response.response().body().items().item().forEach(item -> {

            LocalDateTime time = LocalDateTime.of(
                    LocalDate.parse(item.fcstDate(), DateTimeFormatter.BASIC_ISO_DATE),
                    LocalTime.parse(item.fcstTime(), DateTimeFormatter.ofPattern("HHmm"))
            );

            // ★ 요청 날짜만 필터
            if (!time.toLocalDate().equals(targetDate)) return;

            // ★ 요청 시간 이후만
            if (time.isBefore(targetStart)) return;

            bucket
                    .computeIfAbsent(time, t -> new HashMap<>())
                    .put(item.category(), item.fcstValue());
        });

        // ===============================
        // 5. DTO 생성
        // ===============================
        return bucket.entrySet().stream()
            .sorted(Map.Entry.comparingByKey())
            .map(entry -> {
                LocalDateTime time = entry.getKey();
                Map<String, String> v = entry.getValue();

                return new FestivalWeatherResponse(
                        time,
                        Double.parseDouble(v.getOrDefault("TMP", "0")),
                        Integer.parseInt(v.getOrDefault("REH", "0")),
                        Integer.parseInt(v.getOrDefault("POP", "0")),
                        PrecipitationType.from(v.getOrDefault("PTY", "0")),
                        SkyStatus.from(v.getOrDefault("SKY", "1")),
                        Double.parseDouble(v.getOrDefault("WSD", "0"))
                );
            })
            .toList();
    }

}
