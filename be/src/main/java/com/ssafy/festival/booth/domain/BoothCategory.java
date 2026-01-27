package com.ssafy.festival.booth.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum BoothCategory {
    // ERD 및 와이어프레임 기준 카테고리
    FOOD("푸드"),
    EXPERIENCE("체험 부스"),
    MARKET("마켓"),
    ETC("기타");

    private final String description;
}