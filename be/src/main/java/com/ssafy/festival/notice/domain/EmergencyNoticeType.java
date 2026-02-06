package com.ssafy.festival.notice.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum EmergencyNoticeType {
    MISSING_CHILD("미아"),
    LOST_PROPERTY("분실물"),
    NOTICE("공지사항"),
    ETC("기타");

    private final String description;
}
