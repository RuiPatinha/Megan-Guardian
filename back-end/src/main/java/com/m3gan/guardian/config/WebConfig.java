package com.m3gan.guardian.config;

import com.m3gan.guardian.security.FamilyAccessInterceptor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final FamilyAccessInterceptor familyAccessInterceptor;

    private final String siteLocation;

    public WebConfig(FamilyAccessInterceptor familyAccessInterceptor,
                     @Value("${spring.web.resources.static-locations}") String siteLocation) {
        this.familyAccessInterceptor = familyAccessInterceptor;
        this.siteLocation = siteLocation;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(familyAccessInterceptor).addPathPatterns("/api/**");
    }

    // The site and the API on the same address, so there is only one server to start
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations(siteLocation)
                .setCacheControl(CacheControl.noCache())
                .resourceChain(true)
                .addResolver(new PageResolver());
    }

    /** Opening /children/2 directly gives index.html, and the router of the site does the rest. */
    private static class PageResolver extends PathResourceResolver {

        @Override
        protected Resource getResource(String path, Resource location) throws IOException {
            Resource file = super.getResource(path, location);
            boolean isPage = !path.contains(".") && !path.equals("api") && !path.startsWith("api/");
            return file == null && isPage ? super.getResource("index.html", location) : file;
        }
    }
}
