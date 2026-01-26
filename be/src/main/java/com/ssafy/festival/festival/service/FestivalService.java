package com.ssafy.festival.festival.service;

import com.ssafy.festival.festival.dto.FestivalResponse;
import com.ssafy.festival.festival.model.Festival;
import com.ssafy.festival.festival.model.ProvinceType;
import com.ssafy.festival.festival.repository.FestivalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FestivalService {
    private final FestivalRepository festivalRepository;

    public List<FestivalResponse> getFestivalList(ProvinceType province){
        List<Festival> festivalList = festivalRepository.findByProvince(province);
        return festivalList.stream()
                .map(FestivalResponse::fromEntity)
                .toList();
    }
}
