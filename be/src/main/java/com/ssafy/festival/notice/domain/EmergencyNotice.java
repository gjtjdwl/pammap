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

    @Column(name = "is_urgent", nullable = false)
    private Boolean isUrgent;

    @Column(name = "expired_at")
    private LocalDateTime expiredAt;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Builder
    public EmergencyNotice(Long festivalId, Long writerId, String title, String content, Boolean isUrgent,
            LocalDateTime expiredAt) {
        this.festivalId = festivalId;
        this.writerId = writerId;
        this.title = title;
        this.content = content;
        this.isUrgent = isUrgent != null ? isUrgent : false;
        this.expiredAt = expiredAt;
    }

    public void update(String title, String content, Boolean isUrgent, LocalDateTime expiredAt) {
        if (title != null)
            this.title = title;
        if (content != null)
            this.content = content;
        if (isUrgent != null)
            this.isUrgent = isUrgent;
        if (expiredAt != null)
            this.expiredAt = expiredAt;
    }
}
