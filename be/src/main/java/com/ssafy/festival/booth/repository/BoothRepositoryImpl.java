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
    public List<Booth> searchByKeyword(Long festivalId, String keyword, BoothCategory category) {
        return queryFactory
                .selectDistinct(booth) // 중복 제거 (메뉴가 여러개라 부스가 중복될 수 있음)
                .from(booth)
                .leftJoin(booth.boothItems, boothItem) // 메뉴 검색을 위해 조인
                .where(
                        booth.festivalId.eq(festivalId), // 축제 ID 필터링
                        eqCategory(category), // 카테고리 검색이면 이것만
                        containsKeyword(keyword) // 일반 검색이면 이름+메뉴+설명
                )
                .fetch();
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

        return booth.boothName.contains(keyword)
                .or(booth.description.contains(keyword))
                .or(boothItem.itemName.contains(keyword));
    }
}