package com.m3gan.guardian.converters;

import com.m3gan.guardian.dtos.ChildDto;
import com.m3gan.guardian.models.Child;
import org.springframework.stereotype.Component;

@Component
public class ChildDtoToChild {

    public Child convert(ChildDto childDto) {
        Child child = new Child();

        child.setName(childDto.getName());
        child.setAge(childDto.getAge());
        child.setAvatarId(childDto.getAvatarId());

        return child;
    }
}