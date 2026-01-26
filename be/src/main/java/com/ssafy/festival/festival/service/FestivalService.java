package com.ssafy.festival.festival.service;

import com.ssafy.festival.festival.dto.*;
import com.ssafy.festival.festival.model.Festival;
import com.ssafy.festival.festival.model.Image;
import com.ssafy.festival.festival.model.Program;
import com.ssafy.festival.festival.model.Zone;
import com.ssafy.festival.festival.model.enums.ProvinceType;
import com.ssafy.festival.festival.repository.FestivalRepository;
import com.ssafy.festival.festival.repository.ImageRepository;
import com.ssafy.festival.festival.repository.ProgramRepository;
import com.ssafy.festival.festival.repository.ZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FestivalService {
    private final FestivalRepository festivalRepository;
    private final ImageRepository imageRepository;
    private final ProgramRepository programRepository;
    private final ZoneRepository zoneRepository;

    public List<FestivalResponse> getFestivalList(ProvinceType province){
        List<Festival> festivalList = festivalRepository.findByProvince(province);
        return festivalList.stream()
                .map(FestivalResponse::fromEntity)
                .toList();
    }

    public List<ImageResponse> getFestivalImagesById(Long festivalId){
        List<Image> imageList = imageRepository.findByFestivalId(festivalId);
        return imageList.stream().map(ImageResponse::fromEntity).toList();
    }

    public FestivalDetailResponse getFestivalById(Long festivalId){
        Festival festival = festivalRepository.findById(festivalId)
                .orElseThrow(() -> new IllegalArgumentException("해당 축제가 존재하지 않습니다. id=" + festivalId));
        return FestivalDetailResponse.fromEntity(festival);
    }

    public List<FestivalProgramResponse> getFestivalProgramById(Long festivalId){
        List<Program> programList = programRepository.findByFestivalIdOrderByStartTime(festivalId);
        for(Program p : programList){
            System.out.println(p.toString());
        }
        return programList.stream()
                .map(FestivalProgramResponse::fromEntity)
                .toList();
    }

    public List<FestivalZoneResponse> getFestivalZonesById(Long festivalId){
        List<Zone> zoneList = zoneRepository.findByIdWithSpots(festivalId);
        return zoneList.stream()
                .map(FestivalZoneResponse::fromEntity)
                .toList();
    }
}
