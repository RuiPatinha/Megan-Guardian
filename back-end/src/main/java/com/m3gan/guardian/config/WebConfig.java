package com.m3gan.guardian.config;

import com.m3gan.guardian.security.FamilyAccessInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final FamilyAccessInterceptor familyAccessInterceptor;

    public WebConfig(FamilyAccessInterceptor familyAccessInterceptor) {
        this.familyAccessInterceptor = familyAccessInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(familyAccessInterceptor).addPathPatterns("/api/**");
    }
}
