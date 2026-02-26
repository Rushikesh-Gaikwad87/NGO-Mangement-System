package com.ngoplatform.backend.controller;

import com.ngoplatform.backend.dto.ApiMessageResponse;
import com.ngoplatform.backend.dto.DonationRequest;
import com.ngoplatform.backend.entity.Donation;
import com.ngoplatform.backend.service.DonationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    @PostMapping
    public ResponseEntity<ApiMessageResponse> createDonation(@Valid @RequestBody DonationRequest request) {
        Donation saved = donationService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiMessageResponse("Donation created successfully", saved.getId()));
    }
}
