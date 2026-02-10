package com.ssafy.festival.festival.repository;

import com.querydsl.core.Tuple;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.core.types.dsl.CaseBuilder;
import com.querydsl.core.types.dsl.Expressions;
import com.querydsl.core.types.dsl.NumberTemplate;
import com.querydsl.jpa.impl.JPAQueryFactory;
import com.ssafy.festival.festival.domain.Festival;
import com.ssafy.festival.festival.domain.enums.ProvinceType;
import lombok.RequiredArgsConstructor;

import java.time.LocalDate;
import java.util.List;

import static com.ssafy.festival.festival.domain.QFestival.festival;

@RequiredArgsConstructor
public class FestivalRepositoryImpl implements FestivalRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    @Override
    public List<Festival> findTopFestivals(int limit) {
        LocalDate today = LocalDate.now();

        return queryFactory
                .selectFrom(festival)
                .orderBy(
                        // 1순위: 진행 중인 축제인지 확인 (CaseBuilder 사용)
                        // 진행 중이면 1, 아니면 2를 반환하여 1(진행중)이 먼저 오게 함(ASC)
                        new CaseBuilder()
                                .when(festival.startDate.loe(today).and(festival.endDate.goe(today)))
                                .then(1)
                                .otherwise(2).asc(),

                        // 2순위: 방문객 수 내림차순 (NULL은 마지막에 배치)
                        festival.lastVisitors.desc().nullsLast())
                .limit(limit)
                .fetch();
    }

    @Override
    public List<Festival> searchFestivals(String keyword, ProvinceType province, Integer month) {
        return queryFactory
                .selectFrom(festival)
                .where(
                        nameContains(keyword),
                        provinceEq(province),
                        monthEq(month))
                .orderBy(festival.startDate.desc()) // 최신순 정렬 기본
                .fetch();
    }

    @Override
    public List<Tuple> findNearbyFestivals(Double latitude, Double longitude, int limit, boolean onlyOngoing) {
        // Haversine formula (km)
        // 6371 * acos(cos(radians(lat)) * cos(radians(f.lat)) * cos(radians(f.lng) -
        // radians(lng)) + sin(radians(lat)) * sin(radians(f.lat)))
        NumberTemplate<Double> distanceExpression = Expressions.numberTemplate(Double.class,
                "6371 * acos(cos(radians({0})) * cos(radians({1})) * cos(radians({2}) - radians({3})) + sin(radians({0})) * sin(radians({1})))",
                latitude, festival.latitude, festival.longitude, longitude);

        LocalDate today = LocalDate.now();

        // 50km 반경 Bounding Box 계산
        // 1도 차이 = 약 111km
        double radiusKm = 50.0;
        double latDiff = radiusKm / 111.0;
        // 경도 차이는 위도에 따라 다름. 안전하게 조금 더 넓게 잡거나 계산
        double lonDiff = radiusKm / (111.0 * Math.cos(Math.toRadians(latitude)));

        Double minLat = latitude - latDiff;
        Double maxLat = latitude + latDiff;
        Double minLon = longitude - lonDiff;
        Double maxLon = longitude + lonDiff;

        return queryFactory
                .select(festival, distanceExpression)
                .from(festival)
                .where(
                        festival.latitude.between(minLat, maxLat),
                        festival.longitude.between(minLon, maxLon),
                        onlyOngoing ? festival.startDate.loe(today).and(festival.endDate.goe(today)) : null)
                .orderBy(distanceExpression.asc())
                .limit(limit)
                .fetch();
    }

    private BooleanExpression nameContains(String keyword) {
        return keyword != null ? festival.name.contains(keyword) : null;
    }

    private BooleanExpression provinceEq(ProvinceType province) {
        return province != null ? festival.province.eq(province) : null;
    }

    private BooleanExpression monthEq(Integer month) {
        if (month == null) {
            return null;
        }

        LocalDate now = LocalDate.now();
        int year = now.getYear();

        // 사용자가 검색한 월이 현재 월보다 이전이면 내년을 검색하는 것으로 간주 (선택 사항, 여기서는 단순히 현재 연도로 처리)
        // 로직: 해당 월의 1일 ~ 말일
        LocalDate startOfMonth = LocalDate.of(year, month, 1);
        LocalDate endOfMonth = startOfMonth.withDayOfMonth(startOfMonth.lengthOfMonth());

        return festival.startDate.between(startOfMonth, endOfMonth);
    }
}
