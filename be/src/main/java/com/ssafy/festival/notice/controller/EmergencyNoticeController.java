package com.ssafy.festival.notice.controller;

import com.ssafy.festival.global.common.ApiResponse;
import com.ssafy.festival.notice.dto.EmergencyNoticeRequest;
import com.ssafy.festival.notice.dto.EmergencyNoticeResponse;
import com.ssafy.festival.notice.service.EmergencyNoticeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/festival/{festivalId}/emergency-notices")
@Tag(name = "Emergency Notice", description = "긴급 공지 메시지 관리 API")
public class EmergencyNoticeController {

    private final EmergencyNoticeService emergencyNoticeService;

    @PostMapping
    @Operation(summary = "공지 메시지 등록", description = "새로운 긴급 공지 메시지를 등록합니다.")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "잘못된 요청"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "서버 내부 오류")
    })
    public ResponseEntity<ApiResponse<Long>> createNotice(
            @Parameter(description = "축제 ID") @PathVariable Long festivalId,
            @RequestBody EmergencyNoticeRequest request) {
        Long noticeId = emergencyNoticeService.createNotice(festivalId, request);
        return ResponseEntity.ok(ApiResponse.success(noticeId));
    }

    @GetMapping
    @Operation(summary = "전체 공지 메시지 조회", description = "해당 축제의 모든 공지 메시지를 조회합니다.")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "서버 내부 오류")
    })
    public ResponseEntity<ApiResponse<List<EmergencyNoticeResponse>>> getAllNotices(
            @Parameter(description = "축제 ID") @PathVariable Long festivalId) {
        return ResponseEntity.ok(ApiResponse.success(emergencyNoticeService.getAllNotices(festivalId)));
    }

    @GetMapping("/urgent")
    @Operation(summary = "긴급 공지(배너) 조회", description = "메인 홈 상단(노란 배너)에 띄울 긴급 공지만 조회합니다.")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "서버 내부 오류")
    })
    public ResponseEntity<ApiResponse<List<EmergencyNoticeResponse>>> getUrgentNotices(
            @Parameter(description = "축제 ID") @PathVariable Long festivalId) {
        return ResponseEntity.ok(ApiResponse.success(emergencyNoticeService.getUrgentNotices(festivalId)));
    }

    @PatchMapping("/{noticeId}")
    @Operation(summary = "공지 수정 & 긴급 설정/해제", description = "공지 내용을 수정하거나 긴급 여부(isUrgent) 및 만료일시(expiredAt)를 변경합니다.")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "해당 공지 찾을 수 없음"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "서버 내부 오류")
    })
    public ResponseEntity<ApiResponse<Void>> updateNotice(
            @Parameter(description = "축제 ID") @PathVariable Long festivalId,
            @Parameter(description = "공지 ID") @PathVariable Long noticeId,
            @RequestBody EmergencyNoticeRequest request) {
        emergencyNoticeService.updateNotice(noticeId, request);
        return ResponseEntity.ok(ApiResponse.success());
    }

    @DeleteMapping("/{noticeId}")
    @Operation(summary = "공지 메시지 삭제", description = "특정 공지 메시지를 삭제합니다.")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "서버 내부 오류")
    })
    public ResponseEntity<ApiResponse<Void>> deleteNotice(
            @Parameter(description = "축제 ID") @PathVariable Long festivalId,
            @Parameter(description = "공지 ID") @PathVariable Long noticeId) {
        emergencyNoticeService.deleteNotice(noticeId);
        return ResponseEntity.ok(ApiResponse.success());
    }
}
