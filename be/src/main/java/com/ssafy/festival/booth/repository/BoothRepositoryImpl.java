package com.ssafy.festival.booth.repository;

import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQueryFactory;
import com.ssafy.festival.booth.domain.Booth;
import com.ssafy.festival.booth.domain.BoothCategory;
import lombok.RequiredArgsConstructor;

import java.util.List;

import static com.ssafy.festival.booth.domain.QBooth.booth;
import static com.ssafy.festival.booth.domain.QBoothItem.boothItem;

@RequiredArgsConstructor
public class BoothRepositoryImpl implements BoothRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    @Override
    public List<Booth> searchByKeyword(Long festivalId, String keyword, BoothCategory category, Long zoneId) {
        return queryFactory
                .selectFrom(booth)
                .leftJoin(booth.boothTimes).fetchJoin() // N+1 문제 해결
                .leftJoin(booth.boothItems, boothItem) // 키워드 검색을 위한 boothItem 조인
                .where(
                        booth.festivalId.eq(festivalId),
                        containsKeyword(keyword),
                        eqCategory(category),
                        eqZoneId(zoneId))
                .distinct()
                .fetch();
    }

    private BooleanExpression eqZoneId(Long zoneId) {
        if (zoneId == null) {
            return null;
        }
        return booth.zone.id.eq(zoneId);
    }

    // 카테고리가 있으면 카테고리만 검사
    private BooleanExpression eqCategory(BoothCategory category) {
        if (category == null)
            return null;
        return booth.boothCategory.eq(category);
    }

    // 키워드 검색 (이름 or 설명 or 메뉴이름)
    private BooleanExpression containsKeyword(String keyword) {
        if (keyword == null || keyword.isEmpty())
            return null;

        BooleanExpression nameOrDesc = booth.boothName.contains(keyword)
                .or(booth.description.contains(keyword));

        // boothItem이 null일 수 있으므로 null 체크 추가
        BooleanExpression itemNameMatch = boothItem.itemName.isNotNull()
                .and(boothItem.itemName.contains(keyword));

        return nameOrDesc.or(itemNameMatch);
    }
}