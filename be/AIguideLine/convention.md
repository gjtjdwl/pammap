## 🎯 Context

<aside>
💡

- 현재 프론트엔드 팀과 에러 처리 방식이 합의되지 않음.
- 단순 CRUD라도 성공했을 때와 실패했을 때의 응답 구조가 다르면, 프론트엔드에서 방어 로직을 짜느라 불필요한 공수가 들어감.
- HTTP Status Code(200, 400, 404, 500)만으로는 "축제 기간 종료"와 같은 구체적인 비즈니스 에러를 표현하기 어려움.
- 성능 모니터링(Grafana) 시, HTTP 200만 사용하면 에러율 측정이 불가능함. 따라서 **비즈니스 성공/실패와 HTTP 상태 코드를 일치**시켜야 함.
</aside>

## **🤝 Decision**

<aside>
💡

- 모든 API의 응답 바디(Body)는 `ApiResponse<T>`로 통일한다.
- 단, Controller와 ExceptionHandler의 최종 리턴 타입은 상태코드를 위해 `ResponseEntity<ApiResponse<T>>`를 사용한다.
- 이를 통해 성공 시에는 200 OK, 데이터 없음은 404, 서버 오류는 500 등 **HTTP 표준 상태 코드를 함께 반환**한다.
</aside>

### **📑 상세 규격**

```java
// 1. (Record)
public record ApiResponse<T>(
    String status,      // "SUCCESS" or "ERROR"
    String message,
    T data
) {
    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>("SUCCESS", "요청이 성공", data);
    }
    public static <T> ApiResponse<T> error(String message) {
        return new ApiResponse<>("ERROR", message, null);
    }
}

// 2. [수정됨] Controller 사용 예시
@GetMapping("/{id}")
public ResponseEntity<ApiResponse<FestivalResponse>> getFestival(@PathVariable Long id) {
    FestivalResponse data = festivalService.get(id);
    
    // ResponseEntity로 감싸서 리턴
    return ResponseEntity.ok()
                         .body(ApiResponse.success(data));
}
```


---

## 🎯 Context

<aside>
💡

- Java 16부터 불변형 객체이자 DTO  지원을 위한 Record가 추가됨
- Record vs Class 어떤 구현방식을 사용할 지가 쟁점
- 사람마다 DTO 작성 스타일이 다름 (누구는 `@Data`, 누구는 `@Getter`+`@Builder`).
- 단순 조회(Read)가 많은 서비스 특성상, 데이터가 중간에 변조되지 않음을 보장하는 불변성(Immutability)이 중요함.
</aside>

## **🤝 Decision**

<aside>
💡

- **Controller와 Service 계층을 오가는 모든 Request/Response DTO는 Java `record`를 사용하여 구현한다.**
- JPA Entity는 기존대로 `class`를 사용하되, DTO는 무조건 `record`로 통일한다.
- 데이터 매핑(Entity ↔ Record)은 Record 내부에 **`from`** (Entity -> DTO) 또는 **`toEntity`** (DTO -> Entity) 메서드를 두어 처리한다.
</aside>

### **📑 상세 규격**

- 지양해야 할 방식

```java
// 팀원마다 스타일이 갈리고, 코드가 길어짐
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FestivalResponseDto {
    private String name;
    private String location;
    // ... 필드 추가될 때마다 수정 범위가 큼
}
```

- 이렇게 합시다

```java
// 선언과 동시에 생성자, Getter, equals, hashCode, toString 자동 생성
public record FestivalResponse(
    String name,
    String location,
    LocalDate startDate,
    LocalDate endDate
) {
    // Entity -> DTO 변환 로직 (Static Factory Method)
    public static FestivalResponse from(Festival entity) {
        return new FestivalResponse(
            entity.getName(),
            entity.getLocation(),
            entity.getStartDate(),
            entity.getEndDate()
        );
    }
}
```

- Controller에서 쓸 때

```java
@GetMapping("/{id}")
public ResponseEntity<ApiResponse<FestivalResponse>> getFestival(@PathVariable Long id) {
    Festival festival = festivalRepository.findById(id).orElseThrow();
    
    // Entity를 Record로 변환하여 응답
    return ResponseEntity.ok()
            .body(ApiResponse.success(FestivalResponse.from(festival)));
}
```

---

## 🎯 Context

<aside>
💡

- 각 비즈니스 로직(Service)마다 `try-catch`가 반복되면 코드가 지저분해지고 가독성이 떨어짐.
- 개발자마다 에러 로그를 남기는 방식(e.printStackTrace, log.error, System.out)이 달라, 나중에 로그 분석 및 모니터링이 불가능함.
- ADR-001에 따라, 에러 발생 시에도 `ApiResponse` 규격을 지키면서 HTTP Status Code를 올바르게 매핑해야 함.
</aside>

## **🤝 Decision**

<aside>
💡

- **`@RestControllerAdvice`를 사용하여 모든 예외 처리를 중앙(Global)에서 관리한다.**
- 비즈니스 로직에서는 예외를 잡지 말고, `throw new CustomException(ErrorCode.XXX)`를 던지는 것에만 집중한다.
- 핸들러는 발생한 예외의 `ErrorCode`를 확인하여, **적절한 HTTP Status Code**와 함께 `ApiResponse`를 반환한다.
- **로그 정책:** 예상치 못한 에러(`Exception`)는 `ERROR` 레벨로 스택트레이스를 남기고, 의도된 비즈니스 에러(`CustomException`)는 `WARN` 또는 `INFO` 레벨로 남겨 로그 노이즈를 줄인다.
</aside>

### **📑 상세 규격**

- 에러 코드 예시(에러의 종류를 정의)

```java
@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    // 400 Bad Request
    INVALID_INPUT_VALUE(HttpStatus.BAD_REQUEST, "입력값이 올바르지 않습니다."),
    
    // 404 Not Found
    FESTIVAL_NOT_FOUND(HttpStatus.NOT_FOUND, "해당 축제 정보를 찾을 수 없습니다."),
    
    // 500 Internal Server Error
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "서버 내부 오류가 발생했습니다.");

    private final HttpStatus status;
    private final String message;
}
```

- 비즈니스 로직에서 던질 예외

```java
@Getter
@RequiredArgsConstructor
public class CustomException extends RuntimeException {
    private final ErrorCode errorCode;
}
```

- 중앙 통제 핸들러

```java
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    // 1. 우리가 의도한 비즈니스 예외 처리
    @ExceptionHandler(CustomException.class)
    protected ResponseEntity<ApiResponse<Void>> handleCustomException(CustomException e) {
        log.warn("[Business Exception] : {}", e.getErrorCode().getMessage()); // 황 팀원을 위한 로그
        
        return ResponseEntity
                .status(e.getErrorCode().getStatus()) // 4xx 매핑
                .body(ApiResponse.error(e.getErrorCode().getMessage()));
    }

    // 2. 예상치 못한 시스템 예외 처리 (NullPointer 등)
    @ExceptionHandler(Exception.class)
    protected ResponseEntity<ApiResponse<Void>> handleException(Exception e) {
        log.error("[System Error] : ", e); // 스택트레이스 포함
        
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR) // 500 매핑
                .body(ApiResponse.error("서버 내부 오류가 발생했습니다. 관리자에게 문의하세요."));
    }
}
```

---
## 🎯 Context

<aside>
💡

- **성능 분석 필요:** 부하 테스트 시 단순히 서버가 죽는 것만 보는 게 아니라, "어떤 비즈니스 로직(Method)이 병목인지" 정확히 찾아내야 함.
- **비용 및 환경 제약:** 상용 APM(Datadog 등)을 쓸 예산이 없고, EC2 보안 그룹(Firewall)을 직접 제어할 수 없는 환경임.
- **보안 위험:** 모니터링을 위해 Spring Actuator를 활성화하면, 환경변수나 메모리 덤프 같은 민감 정보가 노출될 위험이 있음.
- **결론:** "가시성(Visibility)"은 확보하되, 애플리케이션 레벨에서 "접근 제어(Security)"를 강제해야 함.
</aside>

## **🤝 Decision**

<aside>
💡

- **기술 스택:** Spring Boot Actuator + Micrometer + Prometheus 조합을 표준으로 채택한다.
- **성능 측정:** 주요 비즈니스 로직에 **`@Timed`** 어노테이션을 사용하여 메소드 단위 실행 시간을 수집한다.
- **보안 정책 (White-list):** `application.yml` 설정을 통해 **모든 Actuator 엔드포인트를 차단**하고, 오직 모니터링에 필수적인 **`health`*와 **`prometheus`** 두 곳만 개방한다.
</aside>

### **📑 상세규격**

- 보안설정

```yaml
management:
  endpoints:
    web:
      exposure:
        # [Security] 민감 정보(env, beans, heapdump)는 절대 노출 금지
        # 오직 상태 확인(health)과 메트릭 수집(prometheus)만 허용
        include: health, prometheus
  endpoint:
    health:
      show-details: always # DB 연결 상태 등 상세 정보 표시
    prometheus:
      enabled: true
  metrics:
    tags:
      application: festival-server # Grafana에서 식별할 앱 이름
```

- @Timed 활성화 설정

```java
@Configuration
public class MonitoringConfig {
    // 이 Bean을 등록해야 @Timed 어노테이션이 작동함 (AOP 설정)
    @Bean
    public TimedAspect timedAspect(MeterRegistry registry) {
        return new TimedAspect(registry);
    }
}
```

- 비즈니스 로직 적용 예시

```java
@Service
@RequiredArgsConstructor
public class FestivalService {

    // Grafana에서 'festival_search'라는 이름으로 실행 시간, 호출 횟수 등을 볼 수 있음
    @Timed(value = "festival.search", description = "축제 검색 로직 수행 시간")
    public List<FestivalResponse> searchFestivals(String keyword) {
        // ... 복잡한 조회 로직 ...
    }
}
```

## 🎯 Context

<aside>
💡

- 구두로 API 스펙을 전달하면 히스토리가 남지 않고, 프론트엔드 팀과의 소통 비용(질문/답변)이 증가함.
- Swagger UI의 "Try it out" 기능을 통해 프론트엔드가 실제 개발 전 API를 테스트해보려 함.
- **핵심 문제:** DTO 필드명만 보고는 이게 무슨 값인지(날짜 형식은? 필수값은?) 알기 어려움.
</aside>

## **🤝 Decision**

<aside>
💡

- **라이브러리:** `springdoc-openapi`를 사용한다.
- **작성 원칙 1 (필수):** 모든 요청/응답 DTO 필드에는 **`@Schema(description = "...", example = "...")`*를 반드시 포함한다. 특히 **`example` 값은 필수**다.
- **작성 원칙 2 (간소화):** Controller 메서드의 설명(`@Operation`)은 **한 문장으로 요약**(`summary`)만 작성하고, 구체적인 설명(`description`)은 복잡한 로직이 아니면 생략한다.
- **작성 원칙 3 (에러 명시):** 성공(200) 외에 발생 가능한 주요 에러(400, 404 등)를 `@ApiResponses`로 명시한다.
</aside>

### **📑 상세규격**

- DTO (Record) - 예시값(Example) 작성하기

```java
public record FestivalResponse(
    @Schema(description = "축제 ID", example = "1")
    Long id,

    @Schema(description = "축제 이름", example = "무주 반딧불 축제") 
    String name,

    @Schema(description = "개최 지역", example = "전라북도 무주군")
    String location,
    
    @Schema(description = "시작일 (YYYY-MM-DD)", example = "2026-09-01")
    LocalDate startDate
) {}
```

- Controller - 요약(Summary)과 에러 응답 명시

```java
@Tag(name = "Festival", description = "축제 관련 API") // Controller 그룹 이름
@RestController
@RequestMapping("/api/festivals")
public class FestivalController {

    @Operation(
        summary = "축제 상세 조회", 
        description = "ID로 특정 축제의 상세 정보를 조회합니다." // 필요할 때만 작성
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "성공"),
        @ApiResponse(responseCode = "404", description = "해당 ID의 축제가 없음"),
        @ApiResponse(responseCode = "500", description = "서버 내부 오류")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FestivalResponse>> getFestival(...) { ... }
}
```

- **Global Config (인증 토큰 설정)**
JWT 등을 쓴다면 "Authorize" 버튼이 나와야 하므로, 설정 파일(`SwaggerConfig.java`)에 `SecurityScheme` 설정을 한 번만 해둔다. (이런걸 고려하라고는 하는데, 로그인 자체도 들어갈지 안들어갈지 애매해서 일단은 껍데기만 만들기)