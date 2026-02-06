package com.ssafy.festival.notice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.festival.notice.domain.EmergencyNotice;
import com.ssafy.festival.notice.dto.EmergencyNoticeCreateRequest;
import com.ssafy.festival.notice.dto.EmergencyNoticeUpdateRequest;
import com.ssafy.festival.notice.dto.EmergencyNoticeResponse;
import com.ssafy.festival.notice.service.EmergencyNoticeService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.jpa.mapping.JpaMetamodelMappingContext;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.doNothing;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(EmergencyNoticeController.class)
@MockBean(JpaMetamodelMappingContext.class) // Required for JPA auditing in WebMvcTest
class EmergencyNoticeControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @Autowired
        private ObjectMapper objectMapper;

        @MockBean
        private EmergencyNoticeService emergencyNoticeService;

        @Test
        @DisplayName("공지 메시지 등록 성공")
        void createNotice() throws Exception {
                // given
                Long festivalId = 1L;
                Long expectedId = 100L;
                String requestBody = """
                                {
                                    "title": "Test Title",
                                    "content": "Test Content",
                                    "isActive": true,
                                    "writerId": 1,
                                    "expiredAt": "2026-12-31T23:59:59",
                                    "type": "NOTICE"
                                }
                                """;

                given(emergencyNoticeService.createNotice(eq(festivalId), any(EmergencyNoticeCreateRequest.class)))
                                .willReturn(expectedId);

                // when & then
                mockMvc.perform(post("/festivals/{festivalId}/emergency-notices", festivalId)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody))
                                .andDo(print())
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.status").value("SUCCESS"))
                                .andExpect(jsonPath("$.data").value(expectedId));
        }

        @Test
        @DisplayName("전체 공지 메시지 조회 성공")
        void getAllNotices() throws Exception {
                // given
                Long festivalId = 1L;
                EmergencyNoticeResponse response = EmergencyNoticeResponse.from(
                                EmergencyNotice.builder()
                                                .festivalId(festivalId)
                                                .title("Test")
                                                .content("Content")
                                                .isActive(false)
                                                .build());

                given(emergencyNoticeService.getAllNotices(festivalId))
                                .willReturn(List.of(response));

                // when & then
                mockMvc.perform(get("/festivals/{festivalId}/emergency-notices", festivalId))
                                .andDo(print())
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.status").value("SUCCESS"))
                                .andExpect(jsonPath("$.data[0].title").value("Test"));
        }

        @Test
        @DisplayName("활성 공지 메시지 조회 성공")
        void getActiveNotices() throws Exception {
                // given
                Long festivalId = 1L;
                EmergencyNoticeResponse response = EmergencyNoticeResponse.from(
                                EmergencyNotice.builder()
                                                .festivalId(festivalId)
                                                .title("Active Notice")
                                                .content("Active Content")
                                                .isActive(true)
                                                .build());

                given(emergencyNoticeService.getActiveNotices(festivalId))
                                .willReturn(List.of(response));

                // when & then
                mockMvc.perform(get("/festivals/{festivalId}/emergency-notices/active", festivalId))
                                .andDo(print())
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.status").value("SUCCESS"))
                                .andExpect(jsonPath("$.data[0].title").value("Active Notice"))
                                .andExpect(jsonPath("$.data[0].isActive").value(true));
        }

        @Test
        @DisplayName("공지 메시지 수정 성공")
        void updateNotice() throws Exception {
                // given
                Long festivalId = 1L;
                Long noticeId = 100L;
                String requestBody = """
                                {
                                    "title": "Updated Title",
                                    "content": "Updated Content",
                                    "isActive": false,
                                    "type": "NOTICE"
                                }
                                """;

                doNothing().when(emergencyNoticeService).updateNotice(eq(noticeId),
                                any(EmergencyNoticeUpdateRequest.class));

                // when & then
                mockMvc.perform(put("/festivals/{festivalId}/emergency-notices/{noticeId}", festivalId, noticeId)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody))
                                .andDo(print())
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.status").value("SUCCESS"));
        }

        @Test
        @DisplayName("공지 메시지 삭제 성공")
        void deleteNotice() throws Exception {
                // given
                Long festivalId = 1L;
                Long noticeId = 100L;

                doNothing().when(emergencyNoticeService).deleteNotice(noticeId);

                // when & then
                mockMvc.perform(delete("/festivals/{festivalId}/emergency-notices/{noticeId}", festivalId,
                                noticeId))
                                .andDo(print())
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.status").value("SUCCESS"));
        }
}
