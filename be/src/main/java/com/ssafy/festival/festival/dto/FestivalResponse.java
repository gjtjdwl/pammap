package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.model.Festival;
import com.ssafy.festival.festival.model.ImageType;
import com.ssafy.festival.festival.model.ProvinceType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class FestivalResponse {
    private Long id;
    private String name;
    private String address;
    private ProvinceType province;
    private String description;
    private String organization;
    private String contact;
    private String homepageLink;
    private String snsLink;
    private Long price;
    private LocalDate startDate;
    private LocalDate endDate;
    private boolean nowHolding;
    private BigDecimal longitude;
    private BigDecimal latitude;

    public static FestivalResponse fromEntity(Festival festival){
        LocalDate now = LocalDate.now();
        boolean holding = false;
        if(now.equals(festival.getStartDate()) || now.equals(festival.getEndDate())
                || (now.isAfter(festival.getStartDate()) && now.isBefore(festival.getEndDate()))) holding = true;

        return new FestivalResponse(
                festival.getId(),
                festival.getName(),
                festival.getAddress(),
                festival.getProvince(),
                festival.getDescription(),
                festival.getOrganization(),
                festival.getContact(),
                festival.getHomepageLink(),
                festival.getSnsLink(),
                festival.getPrice(),
                festival.getStartDate(),
                festival.getEndDate(),
                holding,
                festival.getLongitude(),
                festival.getLatitude()
        );
    }
}
