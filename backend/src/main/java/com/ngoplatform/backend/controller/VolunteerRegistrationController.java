package com.ngoplatform.backend.controller;

import com.ngoplatform.backend.dto.ApiMessageResponse;
import com.ngoplatform.backend.dto.VolunteerRegistrationRequest;
import com.ngoplatform.backend.entity.VolunteerRegistration;
import com.ngoplatform.backend.service.VolunteerRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/volunteer-registrations", "/api/volunteers"})
public class VolunteerRegistrationController {

    private final VolunteerRegistrationService volunteerService;

    public VolunteerRegistrationController(VolunteerRegistrationService volunteerService) {
        this.volunteerService = volunteerService;
    }

    @GetMapping
    public ResponseEntity<List<VolunteerRegistration>> getAllVolunteers() {
        return ResponseEntity.ok(volunteerService.getAll());
    }

    @PostMapping
    public ResponseEntity<ApiMessageResponse> createVolunteerRegistration(@Valid @RequestBody VolunteerRegistrationRequest request) {
        VolunteerRegistration saved = volunteerService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiMessageResponse("Volunteer registration submitted", saved.getId()));
    }
}
