package com.m3gan.guardian.controllers;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class IndexController {

    @GetMapping
    public Map<String, String> showVersion() {
        return Map.of("name", "M3GAN Guardian API", "version", "v1.1");
    }
}