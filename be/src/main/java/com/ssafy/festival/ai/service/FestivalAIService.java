package com.ssafy.festival.ai.service;

import com.ssafy.festival.ai.dto.ExtractionResponse;
import com.ssafy.festival.config.AiProperties;
import com.ssafy.festival.ai.dto.AiProgramDto;
import com.ssafy.festival.global.exception.CustomException;
import com.ssafy.festival.global.exception.ErrorCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class FestivalAIService {

    private final RestClient restClient;

    public FestivalAIService(AiProperties aiProperties) {
        this.restClient = RestClient.builder()
                .baseUrl(aiProperties.getBaseUrl())
                .build();
    }

    public List<AiProgramDto> extractSchedule(Long festivalId, MultipartFile file) {
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        // body.add("festival_id", festivalId);
        body.add("file", file.getResource());

        ExtractionResponse response = restClient.post()
                .uri("/ai/festivals/" + festivalId + "/schedule")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(body)
                .retrieve()
                .body(ExtractionResponse.class);

        if (response == null || response.programs() == null) {
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR);
        }

        return response.programs();
    }
}
