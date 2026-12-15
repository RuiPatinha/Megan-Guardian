package com.m3gan.guardian.converters;

import com.m3gan.guardian.dtos.ChildDto;
import com.m3gan.guardian.models.Child;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ChildToChildDto {

    public ChildDto convert(Child child) {
        ChildDto childDto = new ChildDto();

        childDto.setId(child.getId());
        childDto.setName(child.getName());
        childDto.setAge(child.getAge());
        childDto.setAvatarId(child.getAvatarId() == null ? "initial" : child.getAvatarId());
        childDto.setLat(child.getLat());
        childDto.setLng(child.getLng());
        childDto.setUpdatedAt(child.getUpdatedAt());

        // placeholders: the real values need zones and geofencing
        childDto.setLocation(child.getLocation());
        childDto.setStatus(child.getStatus().name());

        return childDto;
    }

    public List<ChildDto> convert(List<Child> children) {
        return children.stream()
                .map(this::convert)
                .toList();
    }
}