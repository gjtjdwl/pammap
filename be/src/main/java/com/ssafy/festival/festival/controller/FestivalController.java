package com.ssafy.festival.festival.controller;

import com.ssafy.festival.festival.model.ProvinceType;
import com.ssafy.festival.festival.service.FestivalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/festival")
@RequiredArgsConstructor
public class FestivalController {
    private final FestivalService festivalService;

    @GetMapping("")
    public ResponseEntity<?> getFestivalList(
            @RequestParam(required = true, name = "province")ProvinceType province){
        if(province == null) return ResponseEntity.badRequest().body("province 파라미터 누락");
        return ResponseEntity.ok(festivalService.getFestivalList(province));
    }

}
