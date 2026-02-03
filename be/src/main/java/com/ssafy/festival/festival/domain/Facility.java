package com.ssafy.festival.festival.domain;

import com.ssafy.festival.festival.domain.enums.FacilityCategory;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Facility {
    @Id
    @GeneratedValue(strategy = jakarta.persistence.GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "festival_id")
    private Festival festival;

    private String name;

    @Enumerated(EnumType.STRING)
    private FacilityCategory category;

    private String description;

    @Column(name = "start_time")
    private LocalTime startTime;

    @Column(name = "end_time")
    private LocalTime endTime;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(precision = 17, scale = 14)
    private BigDecimal longitude;

    @Column(precision = 17, scale = 14)
    private BigDecimal latitude;

    @Builder
    public Facility(Festival festival, String name, FacilityCategory category, String description,
                    LocalTime startTime, LocalTime endTime, LocalDate startDate, LocalDate endDate,
                    BigDecimal longitude, BigDecimal latitude) {
        this.festival = festival;
        this.name = name;
        this.category = category;
        this.description = description;
        this.startTime = startTime;
        this.endTime = endTime;
        this.startDate = startDate;
        this.endDate = endDate;
        this.longitude = longitude;
        this.latitude = latitude;
    }

    public void modify(
            String name,
            FacilityCategory category,
            String description,
            LocalTime startTime,
            LocalTime endTime,
            LocalDate startDate,
            LocalDate endDate,
            BigDecimal longitude,
            BigDecimal latitude
    ) {
        this.name = name;
        this.category = category;
        this.description = description;
        this.startTime = startTime;
        this.endTime = endTime;
        this.startDate = startDate;
        this.endDate = endDate;
        this.longitude = longitude;
        this.latitude = latitude;
    }

}
