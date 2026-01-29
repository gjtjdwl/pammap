package com.ssafy.festival.booth.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "booth_time")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BoothTime {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booth_id")
    private Booth booth;

    private LocalDateTime startDate;
    private LocalDateTime endDate;
}