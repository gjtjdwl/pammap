package com.ssafy.festival.cache;

import com.github.benmanes.caffeine.cache.Expiry;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.concurrent.TimeUnit;

public class HourlyExpiry<K, V> implements Expiry<K, V> {
    @Override
    public long expireAfterCreate(K key, V value, long currentTime) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime nextHour = now
                .truncatedTo(ChronoUnit.HOURS)
                .plusHours(1);

        Duration duration = Duration.between(now, nextHour);
        return TimeUnit.NANOSECONDS.convert(duration);
    }

    @Override
    public long expireAfterUpdate(K key, V value, long currentTime, long currentDuration) {
        return currentDuration;
    }

    @Override
    public long expireAfterRead(K key, V value, long currentTime, long currentDuration) {
        return currentDuration;
    }
}
