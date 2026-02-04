package com.ssafy.festival.festival.domain;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "spot")
public class Spot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "zone_id")
    private Zone zone;

    @Column(precision = 17, scale = 14)
    private BigDecimal longitude;

    @Column(precision = 17, scale = 14)
    private BigDecimal latitude;

    @Builder
    public Spot(BigDecimal longitude, BigDecimal latitude) {
        this.longitude = longitude;
        this.latitude = latitude;
    }

    public void addZone(Zone zone) {
        this.zone = zone;
    }
}
