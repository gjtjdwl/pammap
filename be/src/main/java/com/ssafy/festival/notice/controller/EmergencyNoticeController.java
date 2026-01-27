package com.ssafy.festival.notice.controller;

import com.ssafy.festival.global.common.ApiResult;
import com.ssafy.festival.notice.dto.EmergencyNoticeCreateRequest;
import com.ssafy.festival.notice.dto.EmergencyNoticeUpdateRequest;
import com.ssafy.festival.notice.dto.EmergencyNoticeResponse;
import com.ssafy.festival.notice.service.EmergencyNoticeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/festivals")
@Tag(name = "Emergency Notice", description = "긴급 공지 메시지 관리 API")
public class EmergencyNoticeController {

        private final EmergencyNoticeService emergencyNoticeService;

        @PostMapping("/{festivalId}/emergency-notices")
        @Operation(summary = "공지 메시지 등록", description = "새로운 긴급 공지 메시지를 등록합니다.")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "201", description = "긴급 공지 등록 성공"),
                        @ApiResponse(responseCode = "400", description = "잘못된 요청 (입력값 누락 등)", content = @Content(schema = @Schema(implementation = ApiResult.class))),
                        @ApiResponse(responseCode = "500", description = "서버 내부 오류", content = @Content(schema = @Schema(implementation = ApiResult.class)))
        })
        public ResponseEntity<ApiResult<Long>> createNotice(
                        @Parameter(description = "축제 ID") @PathVariable Long festivalId,
                        @RequestBody EmergencyNoticeCreateRequest request) {
                Long noticeId = emergencyNoticeService.createNotice(festivalId, request);
                return ResponseEntity.status(HttpStatus.CREATED).body(ApiResult.success(noticeId));
        }

        @GetMapping("/{festivalId}/emergency-notices")
        @Operation(summary = "전체 공지 메시지 조회", description = "해당 축제의 모든 공지 메시지를 조회합니다.")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "공지 목록 조회 성공"),
                        @ApiResponse(responseCode = "500", description = "서버 내부 오류", content = @Content(schema = @Schema(implementation = ApiResult.class)))
        })
        public ResponseEntity<ApiResult<List<EmergencyNoticeResponse>>> getAllNotices(
                        @Parameter(description = "축제 ID") @PathVariable Long festivalId) {
                return ResponseEntity.ok(ApiResult.success(emergencyNoticeService.getAllNotices(festivalId)));
        }

        @GetMapping("/{festivalId}/emergency-notices/active")
        @Operation(summary = "활성 공지(배너/티커) 조회", description = "메인 홈 상단(노란 배너)에 띄울 활성화된 공지만 조회합니다.")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "활성 공지 조회 성공"),
                        @ApiResponse(responseCode = "500", description = "서버 내부 오류", content = @Content(schema = @Schema(implementation = ApiResult.class)))
        })
        public ResponseEntity<ApiResult<List<EmergencyNoticeResponse>>> getActiveNotices(
                        @Parameter(description = "축제 ID") @PathVariable Long festivalId) {
                return ResponseEntity.ok(ApiResult.success(emergencyNoticeService.getActiveNotices(festivalId)));
        }

        @PutMapping("/{festivalId}/emergency-notices/{noticeId}")
        @Operation(summary = "공지 수정 & 긴급 설정/해제", description = "공지 내용을 수정하거나 긴급 여부(isUrgent) 및 만료일시(expiredAt)를 변경합니다.")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "공지 수정 성공"),
                        @ApiResponse(responseCode = "404", description = "해당 공지를 찾을 수 없음", content = @Content(schema = @Schema(implementation = ApiResult.class))),
                        @ApiResponse(responseCode = "500", description = "서버 내부 오류", content = @Content(schema = @Schema(implementation = ApiResult.class)))
        })
        public ResponseEntity<ApiResult<Void>> updateNotice(
                        @Parameter(description = "축제 ID") @PathVariable Long festivalId,
                        @Parameter(description = "공지 ID") @PathVariable Long noticeId,
                        @RequestBody EmergencyNoticeUpdateRequest request) {
                emergencyNoticeService.updateNotice(noticeId, request);
                return ResponseEntity.ok(ApiResult.success(null));
        }

        @DeleteMapping("/{festivalId}/emergency-notices/{noticeId}")
        @Operation(summary = "공지 메시지 삭제", description = "특정 공지 메시지를 삭제합니다.")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "공지 삭제 성공"),
                        @ApiResponse(responseCode = "404", description = "해당 공지를 찾을 수 없음", content = @Content(schema = @Schema(implementation = ApiResult.class))),
                        @ApiResponse(responseCode = "500", description = "서버 내부 오류", content = @Content(schema = @Schema(implementation = ApiResult.class)))
        })
        public ResponseEntity<ApiResult<Void>> deleteNotice(
                        @Parameter(description = "축제 ID") @PathVariable Long festivalId,
                        @Parameter(description = "공지 ID") @PathVariable Long noticeId) {
                emergencyNoticeService.deleteNotice(noticeId);
                return ResponseEntity.ok(ApiResult.success(null));
        }
}
