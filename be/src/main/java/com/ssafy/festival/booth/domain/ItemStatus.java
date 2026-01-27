package com.ssafy.festival.booth.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ItemStatus {
    AVAILABLE("판매중"),
    SOLD_OUT("품절");

    private final String description;
}
