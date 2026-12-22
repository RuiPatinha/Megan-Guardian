package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.ChildDtoToChild;
import com.m3gan.guardian.converters.ChildToChildDto;
import com.m3gan.guardian.dtos.ChildDto;
import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Child;
import com.m3gan.guardian.security.CurrentGuardian;
import com.m3gan.guardian.services.ChildService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponents;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;

@RestController
@RequestMapping("/api/children")
public class ChildController {

    private final ChildService childService;
    private final ChildToChildDto childToChildDto;
    private final ChildDtoToChild childDtoToChild;
    private final CurrentGuardian currentGuardian;

    public ChildController(ChildService childService, ChildToChildDto childToChildDto, ChildDtoToChild childDtoToChild,
                           CurrentGuardian currentGuardian) {
        this.childService = childService;
        this.childToChildDto = childToChildDto;
        this.childDtoToChild = childDtoToChild;
        this.currentGuardian = currentGuardian;
    }

    @GetMapping
    public List<ChildDto> list() {
        return childToChildDto.convert(childService.list(currentGuardian.familyId()));
    }

    @GetMapping("/{childId}")
    public ResponseEntity<ChildDto> show(@PathVariable("childId") Integer id) {
        try {
            Child child = childService.get(id);
            return new ResponseEntity<>(childToChildDto.convert(child), HttpStatus.OK);

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping
    public ResponseEntity<ChildDto> add(@Valid @RequestBody ChildDto childDto,
                                        BindingResult bindingResult,
                                        UriComponentsBuilder uriComponentsBuilder) {

        if (bindingResult.hasErrors() || childDto.getId() != null) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        Child child = childDtoToChild.convert(childDto);
        child.setFamilyId(currentGuardian.familyId());
        Child saved = childService.add(child);

        UriComponents uriComponents = uriComponentsBuilder.path("/api/children/" + saved.getId()).build();
        HttpHeaders headers = new HttpHeaders();
        headers.setLocation(uriComponents.toUri());

        return new ResponseEntity<>(childToChildDto.convert(saved), headers, HttpStatus.CREATED);
    }

    @DeleteMapping("/{childId}")
    public ResponseEntity<Void> delete(@PathVariable("childId") Integer id) {
        try {
            childService.delete(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PutMapping("/{childId}")
    public ResponseEntity<ChildDto> update(@PathVariable("childId") Integer id,
                                           @Valid @RequestBody ChildDto childDto,
                                           BindingResult bindingResult) {

        if (bindingResult.hasErrors()) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        try {
            Child updated = childService.update(id, childDtoToChild.convert(childDto));
            return new ResponseEntity<>(childToChildDto.convert(updated), HttpStatus.OK);

        } catch (ChildNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}