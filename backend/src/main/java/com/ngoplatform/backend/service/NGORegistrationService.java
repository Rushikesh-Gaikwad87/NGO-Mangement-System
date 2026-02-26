package com.ngoplatform.backend.service;

import com.ngoplatform.backend.dto.NgoRegistrationRequest;
import com.ngoplatform.backend.entity.NGO;
import com.ngoplatform.backend.entity.NGORegistration;
import com.ngoplatform.backend.entity.enums.VerificationStatus;
import com.ngoplatform.backend.exception.ResourceNotFoundException;
import com.ngoplatform.backend.repository.NGORegistrationRepository;
import com.ngoplatform.backend.repository.NGORepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NGORegistrationService {

    private final NGORegistrationRepository registrationRepository;
    private final NGORepository ngoRepository;

    public NGORegistrationService(NGORegistrationRepository registrationRepository, NGORepository ngoRepository) {
        this.registrationRepository = registrationRepository;
        this.ngoRepository = ngoRepository;
    }

    public NGORegistration submit(NgoRegistrationRequest request) {
        if (registrationRepository.existsByRegistrationNumber(request.getRegistrationNumber())) {
            throw new IllegalArgumentException("Registration number already exists");
        }

        NGO ngo = new NGO();
        ngo.setName(request.getNgoName());
        ngo.setCategory(request.getCategory());
        ngo.setDescription(request.getDescription());
        ngo.setLocation(request.getAddress());
        ngo.setLogoUrl(request.getLogoUrl());
        ngo.setVerificationStatus(VerificationStatus.PENDING);
        NGO savedNgo = ngoRepository.save(ngo);

        NGORegistration registration = new NGORegistration();
        registration.setNgoName(request.getNgoName());
        registration.setRegistrationNumber(request.getRegistrationNumber());
        registration.setCategory(request.getCategory());
        registration.setDescription(request.getDescription());
        registration.setContactPerson(request.getContactPerson());
        registration.setPhoneNumber(request.getPhoneNumber());
        registration.setEmail(request.getEmail());
        registration.setAddress(request.getAddress());
        registration.setLogoUrl(request.getLogoUrl());
        registration.setVerificationDocumentUrl(request.getVerificationDocumentUrl());
        registration.setApproved(false);
        registration.setNgo(savedNgo);

        return registrationRepository.save(registration);
    }

    public List<NGORegistration> getAll() {
        return registrationRepository.findAll();
    }

    public NGORegistration approve(Long registrationId) {
        NGORegistration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration not found for id: " + registrationId));

        NGO ngo = registration.getNgo();
        if (ngo == null) {
            throw new ResourceNotFoundException("NGO not found for registration id: " + registrationId);
        }

        ngo.setVerificationStatus(VerificationStatus.VERIFIED);
        NGO savedNgo = ngoRepository.save(ngo);

        registration.setApproved(true);
        registration.setNgo(savedNgo);

        return registrationRepository.save(registration);
    }

    public NGORegistration reject(Long registrationId) {
        NGORegistration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration not found for id: " + registrationId));

        registration.setApproved(false);
        NGO ngo = registration.getNgo();
        if (ngo == null) {
            throw new ResourceNotFoundException("NGO not found for registration id: " + registrationId);
        }

        ngo.setVerificationStatus(VerificationStatus.REJECTED);
        ngoRepository.save(ngo);

        return registrationRepository.save(registration);
    }

    public void delete(Long registrationId) {
        NGORegistration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration not found for id: " + registrationId));
        
        // Store the NGO reference before deletion
        NGO associatedNgo = registration.getNgo();
        
        // Clear the NGO reference to avoid constraint issues
        registration.setNgo(null);
        registrationRepository.save(registration);
        
        // Delete the registration first
        registrationRepository.delete(registration);
        
        // Delete the associated NGO if it exists and no other registrations reference it
        if (associatedNgo != null) {
            // Check if any other registrations reference this NGO
            boolean hasOtherReferences = registrationRepository.existsByNgo(associatedNgo);
            if (!hasOtherReferences) {
                ngoRepository.delete(associatedNgo);
            }
        }
    }
}
