package com.ssafy.festival.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import com.ssafy.festival.cache.HourlyExpiry;
import com.ssafy.festival.global.common.enums.CacheType;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCache;

import org.springframework.cache.support.SimpleCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Arrays;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Configuration
@EnableCaching
public class CacheConfig {

        @Bean
        public CacheManager cacheManager() {
                SimpleCacheManager cacheManager = new SimpleCacheManager();

                List<CaffeineCache> caches = Arrays.asList(
                                new CaffeineCache(
                                                "festivalWeather",
                                                Caffeine.newBuilder()
                                                                .expireAfter(new HourlyExpiry<>())
                                                                .build()),
                                new CaffeineCache(
                                                "festivalList",
                                                Caffeine.newBuilder()
                                                                .expireAfterWrite(60, TimeUnit.SECONDS)
                                                                .maximumSize(1000)
                                                                .build()),
                                new CaffeineCache(
                                                "festivalTop",
                                                Caffeine.newBuilder()
                                                                .expireAfterWrite(1, TimeUnit.HOURS)
                                                                .maximumSize(100)
                                                                .build()));

                cacheManager.setCaches(caches);
                return cacheManager;
        }
}
