package com.m3gan.guardian.services;

import com.m3gan.guardian.exceptions.ChildNotFoundException;
import com.m3gan.guardian.models.Child;

public interface LocationService {

    Child move(Integer childId, double lat, double lng) throws ChildNotFoundException;
}