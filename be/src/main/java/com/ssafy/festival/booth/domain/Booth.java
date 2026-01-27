package com.ssafy.festival.booth.domain;

import jakarta.persistence.*;
import lombok.*;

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
    private Long festivalId; // 축제와 연관관계 매핑 전이라면 우선 ID로 관리

    @Column(nullable = false, length = 100)
    private String boothName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "location_code", length = 100)
    private String locationCode;

    @Enumerated(EnumType.STRING) // Enum 사용 권장
    private BoothCategory boothCategory;

    private Integer waitingTeams;

    // 부스 운영 시간과의 1:N 관계 (조회용)
    @OneToMany(mappedBy = "booth")
    private List<BoothTime> boothTimes = new ArrayList<>();
}