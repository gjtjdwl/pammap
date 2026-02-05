package com.ssafy.festival.booth.domain;

import jakarta.persistence.*;
import lombok.*;

import com.ssafy.festival.festival.domain.Zone;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "booths")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Booth {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "booth_id")
    private Long id;

    @Column(name = "festival_id", nullable = false)
    private Long festivalId;

    @Column(nullable = false, length = 100)
    private String boothName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "zone_id")
    private Zone zone;

    @Column(precision = 17, scale = 14, nullable = false)
    private BigDecimal latitude;

    @Column(precision = 17, scale = 14, nullable = false)
    private BigDecimal longitude;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Enumerated(EnumType.STRING)
    private BoothCategory boothCategory;

    private Integer waitingTeams;

    // 부스 운영 시간과의 1:N 관계 (조회용)
    @OneToMany(mappedBy = "booth")
    private List<BoothTime> boothTimes = new ArrayList<>();

    // 메뉴와의 1:N 관계 (조회용)
    @OneToMany(mappedBy = "booth")
    private List<BoothItem> boothItems = new ArrayList<>();
}