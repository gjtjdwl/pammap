package com.ssafy.festival.festival.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.festival.ai.dto.AiProgramDto;
import com.ssafy.festival.ai.dto.ExtractionResponse;
import com.ssafy.festival.ai.service.FestivalAIService;
import com.ssafy.festival.festival.service.FestivalService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.data.jpa.mapping.JpaMetamodelMappingContext;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(FestivalController.class)
class FestivalProgramScenarioTest {

    @MockitoBean
    private JpaMetamodelMappingContext jpaMetamodelMappingContext;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private FestivalService festivalService;

    @MockitoBean
    private FestivalAIService festivalAIService;

    @Test
    @DisplayName("이미지에서 프로그램 추출 후 저장 시나리오 (필드명 불일치 재현)")
    void extractAndSaveScenario() throws Exception {
        // -------------------------------------------------------------------
        // 1. 이미지에서 프로그램 추출 (Mock Response)
        // -------------------------------------------------------------------
        Long festivalId = 1L;
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "schedule.png",
                MediaType.IMAGE_PNG_VALUE,
                "dummy content".getBytes());

        // User provided realistic data
        List<AiProgramDto> extractedPrograms = List.of(
                new AiProgramDto(3L, "초혼점등(燈)", "", false, "2026-02-04", "19:00:00", "19:30:00", ""),
                new AiProgramDto(3L, "태권도-스페셜태권도공연단", "", false, "2026-02-04", "20:30:00", "21:00:00", ""),
                new AiProgramDto(3L, "락-지운밴드", "", false, "2026-02-04", "21:00:00", "21:30:00", ""),
                new AiProgramDto(3L, "팝-현술", "", false, "2026-02-05", "19:00:00", "19:30:00", ""),
                new AiProgramDto(3L, "밴드-기라성", "", false, "2026-02-05", "19:30:00", "20:00:00", ""),
                new AiProgramDto(3L, "팝-오티엔티", "", false, "2026-02-05", "20:30:00", "21:00:00", ""));

        given(festivalAIService.extractSchedule(eq(festivalId), any()))
                .willReturn(extractedPrograms);

        // 추출 API 호출 검증
        mockMvc.perform(multipart("/festivals/{festivalId}/programs/extract", festivalId)
                .file(file))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].name").value("초혼점등(燈)")); // FE Extract 호환: name으로 나가는지 검증
                                                                         // jsonPath
                                                                         // 수정)

        // -------------------------------------------------------------------
        // 2. 프로그램 저장 (FE -> BE 요청 시뮬레이션: title 필드 사용)
        // -------------------------------------------------------------------

        // FE에서 보내는 데이터 형태 (AiProgramDto의 name 대신 title 사용)
        // 위 데이터 중 하나를 골라 수정한 것으로 가정
        String feRequestBody = """
                [
                    {
                        "festivalId": 3,
                        "title": "수정된 초혼점등(燈)",
                        "description": "점등식 (수정됨)",
                        "allDay": false,
                        "date": "2026-02-04",
                        "startTime": "19:00:00",
                        "endTime": "19:30:00",
                        "location": "메인 광장"
                    }
                ]
                """;

        // 저장 API 호출
        mockMvc.perform(post("/festivals/{festivalId}/programs", festivalId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(feRequestBody))
                .andDo(print())
                .andExpect(status().isOk());

        // -------------------------------------------------------------------
        // 3. 내부 동작 검증 (필드명 불일치 확인)
        // -------------------------------------------------------------------

        // ArgumentCaptor를 사용하여 실제 서비스에 전달된 객체 포착
        ArgumentCaptor<List<AiProgramDto>> captor = ArgumentCaptor.forClass(List.class);
        verify(festivalService).savePrograms(eq(festivalId), captor.capture());

        List<AiProgramDto> capturedList = captor.getValue();
        AiProgramDto capturedProgram = capturedList.get(0);

        // [수정 완료] 이제 필드명이 일치하므로 title 필드가 정상적으로 매핑되어야 함
        assertThat(capturedProgram.title()).isEqualTo("수정된 초혼점등(燈)");

        // 참고: 만약 title이 아닌 description 같은 일치하는 필드는 잘 들어갔는지 확인
        assertThat(capturedProgram.description()).isEqualTo("점등식 (수정됨)");
    }
}
