package com.ssafy.festival.booth.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum BoothCategory {

    FOOD("음식"),
    EXPERIENCE("체험"),
    MARKET("상품"),
    ETC("기타");

    private final String description;
}