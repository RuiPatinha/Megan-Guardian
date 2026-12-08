package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.ChildToChildDto;
import com.m3gan.guardian.dtos.ChildDto;
import com.m3gan.guardian.services.ChildService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/children")
public class ChildController {

    private final ChildService childService;
    private final ChildToChildDto childToChildDto;

    public ChildController(ChildService childService, ChildToChildDto childToChildDto) {
        this.childService = childService;
        this.childToChildDto = childToChildDto;
    }

    @GetMapping
    public List<ChildDto> list() {
        return childToChildDto.convert(childService.list());
    }
}