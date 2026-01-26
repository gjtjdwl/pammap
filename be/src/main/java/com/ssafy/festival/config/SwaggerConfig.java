package com.ssafy.festival.booth.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.context.annotation.Configuration;

@OpenAPIDefinition(
        info = @Info(
                title = "공통 A507 API",
                description = "싸피 14기 공통프로젝트 A507 백엔드 API 문서",
                version = "v1.0"
        )
)
@Configuration
public class SwaggerConfig {
}
