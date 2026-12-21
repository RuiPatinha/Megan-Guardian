package com.m3gan.guardian.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

// The tests turn it off, so nothing changes in the background
@Configuration
@EnableScheduling
@ConditionalOnProperty(name = "guardian.scheduling.enabled", matchIfMissing = true)
public class SchedulingConfig {
}
