package com.ssafy.festival.festival.domain;

import com.ssafy.festival.festival.domain.enums.ProvinceType;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Festival {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String address;

    @Enumerated(EnumType.STRING)
    private ProvinceType province;

    private String description;
    private String organization;

    @Column(length = 11)
    private String contact;

    @Column(name = "hompage_link")
    private String homepageLink;

    @Column(name = "sns_link")
    private String snsLink;

    private Long price;

    @Column(name = "last_visitors")
    private Long lastVisitors;

    private LocalDate startDate;
    private LocalDate endDate;

    @Column(precision = 17, scale = 14)
    private BigDecimal longitude;

    @Column(precision = 17, scale = 14)
    private BigDecimal latitude;

    @Column(name = "image_url")
    private String imageUrl;

    @OneToMany(mappedBy = "festival")
    List<Program> programs = new ArrayList<>();

    @OneToMany(mappedBy = "festival", cascade = CascadeType.ALL, orphanRemoval = true)
    List<Zone> zones = new ArrayList<>();

    @OneToMany(mappedBy = "festival", cascade = CascadeType.ALL, orphanRemoval = true)
    List<Facility> facilities = new ArrayList<>();

    public void addZone(Zone zone) {
        this.zones.add(zone);
    }

    public void addFacility(Facility facility) {
        this.facilities.add(facility);
    }

}
