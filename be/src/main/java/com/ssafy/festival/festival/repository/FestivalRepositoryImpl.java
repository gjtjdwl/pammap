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

        return queryFactory
                .select(festival, distanceExpression)
                .from(festival)
                .where(
                        festival.latitude.isNotNull(),
                        festival.longitude.isNotNull(),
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
        // startDate의 월이 month와 같거나, 기간 내에 해당 월이 포함되는지 등 로직 필요.
        // 요구사항: "start_date의 '월(Month)'이 선택한 월과 일치하는가?" -> 단순하게 start_date 기준
        return festival.startDate.month().eq(month);
    }
}
