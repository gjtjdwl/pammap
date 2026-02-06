package com.ssafy.festival.notice.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
@Table(name = "emergency_notice")
public class EmergencyNotice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "festival_id", nullable = false)
    private Long festivalId;

    @Column(name = "writer_id", nullable = false)
    private Long writerId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 2048)
    private String content;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive;

    @Column(name = "expired_at")
    private LocalDateTime expiredAt;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EmergencyNoticeType type = EmergencyNoticeType.ETC;

    @Builder
    public EmergencyNotice(Long festivalId, Long writerId, String title, String content, Boolean isActive,
            LocalDateTime expiredAt, EmergencyNoticeType type) {
        this.festivalId = festivalId;
        this.writerId = writerId;
        this.title = title;
        this.content = content;
        this.isActive = isActive != null ? isActive : true;
        this.expiredAt = expiredAt;
        this.type = type != null ? type : EmergencyNoticeType.ETC;
    }

    public void update(String title, String content, Boolean isActive, LocalDateTime expiredAt,
            EmergencyNoticeType type) {
        if (title != null)
            this.title = title;
        if (content != null)
            this.content = content;
        if (isActive != null)
            this.isActive = isActive;
        if (expiredAt != null)
            this.expiredAt = expiredAt;
        if (type != null)
            this.type = type;
    }
}
