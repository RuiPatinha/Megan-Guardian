package com.m3gan.guardian.controllers;

import com.m3gan.guardian.converters.ChildDtoToChild;
import com.m3gan.guardian.converters.ChildToChildDto;
import com.m3gan.guardian.dtos.ChildDto;
import com.m3gan.guardian.exceptions.InvalidRequestException;
import com.m3gan.guardian.models.Child;
import com.m3gan.guardian.security.CurrentGuardian;
import com.m3gan.guardian.services.ChildService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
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
    public ChildDto show(@PathVariable("childId") Integer id) {
        return childToChildDto.convert(childService.get(id));
    }

    @PostMapping
    public ResponseEntity<ChildDto> add(@Valid @RequestBody ChildDto childDto,
                                        UriComponentsBuilder uriComponentsBuilder) {
        if (childDto.getId() != null) {
            throw new InvalidRequestException("The id is chosen by the server");
        }

        Child child = childDtoToChild.convert(childDto);
        child.setFamilyId(currentGuardian.familyId());
        Child saved = childService.add(child);

        return ResponseEntity
                .created(uriComponentsBuilder.path("/api/children/" + saved.getId()).build().toUri())
                .body(childToChildDto.convert(saved));
    }

    @DeleteMapping("/{childId}")
    public ResponseEntity<Void> delete(@PathVariable("childId") Integer id) {
        childService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{childId}")
    public ChildDto update(@PathVariable("childId") Integer id, @Valid @RequestBody ChildDto childDto) {
        return childToChildDto.convert(childService.update(id, childDtoToChild.convert(childDto)));
    }
}
