package com.ssafy.festival.search.controller;

import com.ssafy.festival.search.dto.SearchResponse;
import com.ssafy.festival.search.service.SearchService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController {

    private final SearchService searchService;

    @GetMapping
    @Operation(summary = "통합 검색", description = "부스와 편의시설을 이름, 메뉴, 카테고리 등으로 검색")
    public ResponseEntity<List<SearchResponse>> search(@RequestParam String keyword) {
        return ResponseEntity.ok(searchService.search(keyword));
    }
}