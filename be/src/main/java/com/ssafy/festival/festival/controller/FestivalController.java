package com.ssafy.festival.festival.controller;

import com.ssafy.festival.festival.dto.*;
import com.ssafy.festival.festival.model.enums.ProvinceType;
import com.ssafy.festival.festival.service.FestivalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@Tag(name = "축제 API", description = "축제 정보 관련 API입니다.")
@RestController
@RequestMapping("/festival")
@RequiredArgsConstructor
public class FestivalController {
    private final FestivalService festivalService;

    @GetMapping("")
    @Operation(summary = "자치도로 축제 필터", description = "자치도 값을 query parameter로 전달 시 해당하는 축제 목록 반환 (확장성을 위해 목록을 반환하도록 개발)")
    @ApiResponse(responseCode = "200", description = "성공",
            content = @Content(
                    array = @ArraySchema(
                            schema = @Schema(implementation = FestivalResponse.class)
                    )
            )
    )
    @Parameter(name = "province", description = "자치도명")
    public ResponseEntity<?> getFestivalList(
            @RequestParam(required = true, name = "province")ProvinceType province){
        if(province == null) return ResponseEntity.badRequest().body("province 파라미터 누락");
        return ResponseEntity.ok(festivalService.getFestivalList(province));
    }


    @GetMapping("/{festivalId}")
    @Operation(summary = "id로 축제 정보 조회", description = "축제 id를 path variable로 전달 시 해당 축제 세부 정보 반환 (이미지 함께 반환)")
    @ApiResponse(responseCode = "200", description = "성공",
            content = @Content(
                    schema = @Schema(
                            implementation = FestivalDetailResponse.class
                    )
            )
    )
    public ResponseEntity<?> getFestivalById(
            @PathVariable(required = true, name = "festivalId")Long festivalId){
        return ResponseEntity.ok(festivalService.getFestivalById(festivalId));
    }

    @Operation(summary = "id로 축제 이미지 목록 조회", description = "축제 id를 path variable로 전달 시 해당 축제 이미지 목록 반환")
    @ApiResponse(responseCode = "200", description = "성공",
            content = @Content(
                    array = @ArraySchema(
                            schema = @Schema(implementation = ImageResponse.class)
                    )
            )
    )
    @GetMapping("/{festivalId}/images")
    public ResponseEntity<?> getFestivalImagesById(
            @PathVariable(required = true, name = "festivalId")Long festivalId){
        return ResponseEntity.ok(festivalService.getFestivalImagesById(festivalId));
    }


    @Operation(summary = "id로 축제 프로그램 목록 조회", description = "축제 id를 path variable로 전달 시 해당 축제 프로그램 목록 반환")
    @ApiResponse(responseCode = "200", description = "성공",
            content = @Content(
                    array = @ArraySchema(
                            schema = @Schema(implementation = FestivalProgramResponse.class)
                    )
            )
    )
    @GetMapping("/{festivalId}/program")
    public ResponseEntity<?> getFestivalProgramById(
            @PathVariable(required = true, name = "festivalId")Long festivalId){
        return ResponseEntity.ok(festivalService.getFestivalProgramById(festivalId));
    }

    @Operation(summary = "id로 축제 존 목록 조회", description = "축제 id를 path variable로 전달 시 해당 축제에 존재하는 존(zone) 목록 반환")
    @ApiResponse(responseCode = "200", description = "성공",
            content = @Content(
                    array = @ArraySchema(
                            schema = @Schema(implementation = FestivalZoneResponse.class)
                    )
            )
    )
    @GetMapping("/{festivalId}/map/zones")
    public ResponseEntity<?> getFestivalZonesById(
            @PathVariable(required = true, name = "festivalId")Long festivalId){
        return ResponseEntity.ok(festivalService.getFestivalZonesById(festivalId));
    }

    @Operation(summary = "id로 축제 편의시설 목록 조회", description = "축제 id를 path variable로 전달 시 해당 축제에 존재하는 편의시설 목록 반환")
    @ApiResponse(responseCode = "200", description = "성공",
            content = @Content(
                    array = @ArraySchema(
                            schema = @Schema(implementation = FestivalZoneResponse.class)
                    )
            )
    )
    @GetMapping("/{festivalId}/map/facilities")
    public ResponseEntity<?> getFestivalFacillitiesById(
            @PathVariable(required = true, name = "festivalId")Long festivalId){
        return ResponseEntity.ok(festivalService.getFestivalFacillitiesById(festivalId));
    }


}
