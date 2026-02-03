package com.ssafy.festival.search.controller;

import com.ssafy.festival.global.common.ApiResult;
import com.ssafy.festival.search.dto.SearchResponse;
import com.ssafy.festival.search.service.SearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Search", description = "검색 API")
@RestController
@RequestMapping("/search")
@RequiredArgsConstructor
public class SearchController {

    private final SearchService searchService;

    @GetMapping("/festivals/{festivalId}/search")
    @Operation(summary = "검색", description = "특정 축제 내에서 부스와 편의시설을 이름, 메뉴, 카테고리 등으로 검색")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "성공"),
            @ApiResponse(responseCode = "500", description = "서버 내부 오류")
    })
    public ResponseEntity<ApiResult<List<SearchResponse>>> search(
            @PathVariable Long festivalId,
            @RequestParam String keyword) {
        return ResponseEntity.ok(ApiResult.success(searchService.search(festivalId, keyword)));
    }
}