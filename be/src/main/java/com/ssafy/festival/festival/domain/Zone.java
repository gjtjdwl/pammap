package com.ssafy.festival.festival.domain;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Zone {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "festival_id")
    private Festival festival;

    private String name;
    private String description;
    private String color;

    @OneToMany(mappedBy = "zone", cascade = CascadeType.ALL, orphanRemoval = true)
    List<Spot> spots = new ArrayList<>();

    @Builder
    public Zone(Festival festival, String name, String description, String color) {
        this.festival = festival;
        this.name = name;
        this.description = description;
        this.color = (color != null) ? color : "#00bc2a";
    }

    public void addSpot(Spot spot) {
        this.spots.add(spot);
        spot.addZone(this);
    }
}
