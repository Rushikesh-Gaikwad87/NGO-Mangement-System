package com.ngoplatform.backend.controller;

import com.ngoplatform.backend.dto.ApiMessageResponse;
import com.ngoplatform.backend.dto.NgoRegistrationRequest;
import com.ngoplatform.backend.entity.NGORegistration;
import com.ngoplatform.backend.service.NGORegistrationService;
import com.ngoplatform.backend.service.FileStorageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/ngo-registrations")
public class NGORegistrationController {

    private final NGORegistrationService registrationService;
    private final FileStorageService fileStorageService;

    public NGORegistrationController(NGORegistrationService registrationService, FileStorageService fileStorageService) {
        this.registrationService = registrationService;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping
    public ResponseEntity<List<NGORegistration>> getAllRegistrations() {
        return ResponseEntity.ok(registrationService.getAll());
    }

    @PostMapping
    public ResponseEntity<ApiMessageResponse> submitRegistration(@Valid @RequestBody NgoRegistrationRequest request) {
        NGORegistration saved = registrationService.submit(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiMessageResponse("NGO registration submitted", saved.getId()));
    }

    @PostMapping(value = "/with-logo", consumes = "multipart/form-data")
    public ResponseEntity<ApiMessageResponse> submitRegistrationWithLogo(
            @RequestParam("logo") MultipartFile logoFile,
            @RequestParam("ngoName") String ngoName,
            @RequestParam("registrationNumber") String registrationNumber,
            @RequestParam("category") String category,
            @RequestParam("description") String description,
            @RequestParam("contactPerson") String contactPerson,
            @RequestParam("phoneNumber") String phoneNumber,
            @RequestParam("email") String email,
            @RequestParam("address") String address,
            @RequestParam(value = "verificationDocument", required = false) MultipartFile verificationDocument) {
        
        try {
            // Store the logo file
            String logoUrl = null;
            if (logoFile != null && !logoFile.isEmpty()) {
                logoUrl = fileStorageService.storeFile(logoFile, "logos");
            }
            
            // Store the verification document if provided
            String verificationDocumentUrl = null;
            if (verificationDocument != null && !verificationDocument.isEmpty()) {
                verificationDocumentUrl = fileStorageService.storeFile(verificationDocument, "documents");
            }

            // Create registration request object
            NgoRegistrationRequest request = new NgoRegistrationRequest();
            request.setNgoName(ngoName);
            request.setRegistrationNumber(registrationNumber);
            request.setCategory(category);
            request.setDescription(description);
            request.setContactPerson(contactPerson);
            request.setPhoneNumber(phoneNumber);
            request.setEmail(email);
            request.setAddress(address);
            request.setLogoUrl(logoUrl);
            request.setVerificationDocumentUrl(verificationDocumentUrl);

            NGORegistration saved = registrationService.submit(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new ApiMessageResponse("NGO registration with logo submitted successfully", saved.getId()));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiMessageResponse("Failed to process registration: " + e.getMessage(), null));
        }
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<ApiMessageResponse> approveRegistration(@PathVariable Long id) {
        NGORegistration updated = registrationService.approve(id);
        return ResponseEntity.ok(new ApiMessageResponse("NGO registration approved", updated.getId()));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<ApiMessageResponse> rejectRegistration(@PathVariable Long id) {
        NGORegistration updated = registrationService.reject(id);
        return ResponseEntity.ok(new ApiMessageResponse("NGO registration rejected", updated.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessageResponse> deleteRegistration(@PathVariable Long id) {
        registrationService.delete(id);
        return ResponseEntity.ok(new ApiMessageResponse("NGO registration deleted", id));
    }
}
