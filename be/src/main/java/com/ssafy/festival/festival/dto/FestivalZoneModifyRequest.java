package com.ssafy.festival.festival.dto;

import java.math.BigDecimal;

public record FestivalZoneModifyRequest(
        BigDecimal longitude,
        BigDecimal latitude
){

}
