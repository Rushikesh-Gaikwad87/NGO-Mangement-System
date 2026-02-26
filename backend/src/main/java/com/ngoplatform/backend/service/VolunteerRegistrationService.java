package com.ngoplatform.backend.service;

import com.ngoplatform.backend.dto.VolunteerRegistrationRequest;
import com.ngoplatform.backend.entity.NGO;
import com.ngoplatform.backend.entity.VolunteerRegistration;
import com.ngoplatform.backend.exception.ResourceNotFoundException;
import com.ngoplatform.backend.repository.NGORepository;
import com.ngoplatform.backend.repository.VolunteerRegistrationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VolunteerRegistrationService {

    private final VolunteerRegistrationRepository volunteerRepository;
    private final NGORepository ngoRepository;

    public VolunteerRegistrationService(VolunteerRegistrationRepository volunteerRepository, NGORepository ngoRepository) {
        this.volunteerRepository = volunteerRepository;
        this.ngoRepository = ngoRepository;
    }

    public List<VolunteerRegistration> getAll() {
        return volunteerRepository.findAll();
    }

    public VolunteerRegistration create(VolunteerRegistrationRequest request) {
        VolunteerRegistration registration = new VolunteerRegistration();
        registration.setName(request.getName());
        registration.setEmail(request.getEmail());
        registration.setSkills(request.getSkills());
        registration.setPreferredNgoOrCause(request.getPreferredNgoOrCause());

        if (request.getNgoId() != null) {
            NGO ngo = ngoRepository.findById(request.getNgoId())
                    .orElseThrow(() -> new ResourceNotFoundException("NGO not found for id: " + request.getNgoId()));
            registration.setNgo(ngo);
        }

        return volunteerRepository.save(registration);
    }
}
