package com.ssafy.festival.festival.service;

import com.ssafy.festival.config.AiProperties;
import com.ssafy.festival.config.WeatherProperties;
import com.ssafy.festival.festival.domain.Festival;
import com.ssafy.festival.festival.domain.enums.PrecipitationType;
import com.ssafy.festival.festival.domain.enums.SkyStatus;
import com.ssafy.festival.festival.dto.*;
import com.ssafy.festival.festival.dto.weather.*;
import com.ssafy.festival.festival.repository.FestivalRepository;
import com.ssafy.festival.global.exception.CustomException;
import com.ssafy.festival.global.exception.ErrorCode;
import io.micrometer.core.annotation.Timed;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class WeatherService {
    private final FestivalRepository festivalRepository;
    private final RestTemplate restTemplate;
    private final WeatherProperties weatherProperties;
    private final AiProperties aiProperties;

    // 위경도 -> 기상청 격자 좌표 변환
    @Timed(value = "festival.weather.coord", description = "Time taken to convert coordinates to weather grid")
    public WeatherGrid convertToGrid(BigDecimal latitude, BigDecimal longitude) {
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
    public WeatherCurrentResponse getCurrentFestivalWeather(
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

        return new WeatherCurrentResponse(
                LocalDateTime.now(ZoneId.of("Asia/Seoul")),
                Double.parseDouble(valueMap.get("T1H")),
                Integer.parseInt(valueMap.get("REH")),
                PrecipitationType.fromKma(valueMap.get("PTY")),
                valueMap.get("RN1"),
                Double.parseDouble(valueMap.get("WSD")));
    }

    @Timed(value = "festival.weather.forecast.api", description = "Time taken to call weather forecast API")
    public List<Map<String, Object>> callWeatherForecastApi(
            int nx,
            int ny,
            String baseDate,
            String baseTime) {
        String url = UriComponentsBuilder
                .fromHttpUrl(weatherProperties.getBaseUrl() + "/getVilageFcst")
                .queryParam("serviceKey", weatherProperties.getApiKey())
                .queryParam("numOfRows", 500)
                .queryParam("pageNo", 1)
                .queryParam("dataType", "JSON")
                .queryParam("base_date", baseDate)
                .queryParam("base_time", baseTime)
                .queryParam("nx", nx)
                .queryParam("ny", ny)
                .build()
                .toUriString();

        Map<String, Object> response = restTemplate.getForObject(url, Map.class);

        Map<String, Object> body = (Map<String, Object>) ((Map<String, Object>) response.get("response"))
                .get("body");

        List<Map<String, Object>> items = (List<Map<String, Object>>) ((Map<String, Object>) body.get("items"))
                .get("item");
        return items;
    }

    @Timed(value = "festival.weather.forecast.parse", description = "Time taken to parse weather forecast data")
    public List<WeatherForecastResponse> parseWeatherForecastItems(
            List<Map<String, Object>> items,
            LocalDateTime requestTime) {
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

        List<WeatherForecastResponse> result = new ArrayList<>();

        for (LocalDateTime time = startTime; !time.isAfter(endTime); time = time.plusHours(1)) {

            Map<String, String> valueMap = forecastMap.get(time);
            if (valueMap == null) {
                continue; // 해당 시간 예보 없으면 스킵
            }

            result.add(new WeatherForecastResponse(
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

    // 단기 예보
    @Timed(value = "festival.weather.forecast", description = "Time taken to fetch future festival weather")
    public List<WeatherForecastResponse> getFutureFestivalWeather(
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

        List<Map<String, Object>> items = callWeatherForecastApi(nx, ny, vilageBaseDate, vilageBaseTime);

        return parseWeatherForecastItems(items, requestTime);
    }

    @Timed(value = "festival.weather.recommendation", description = "Time taken to fetch festival weather recommendation")
    public WeatherRecommendationResponse getFestivalWeatherRecommendation(
            Long festivalId,
            LocalDateTime requestTime) {

        Festival festival = festivalRepository.findById(festivalId)
                .orElseThrow(() -> new CustomException(ErrorCode.FESTIVAL_NOT_FOUND));
        FestivalDetailResponse festivalInfo = FestivalDetailResponse.from(festival);
        WeatherCurrentResponse current = getCurrentFestivalWeather(festivalId, requestTime);
        List<WeatherForecastResponse> forecast = getFutureFestivalWeather(festivalId, requestTime);

        WeatherRecommendationRequest recommendationRequest
                = new WeatherRecommendationRequest(festivalInfo, current, forecast);

        WeatherRecommendationResponse result = restTemplate.postForObject(
                aiProperties.getBaseUrl() + "/ai/festivals/recommend",
                recommendationRequest,
                WeatherRecommendationResponse.class
        );

        return result;
    }
}
