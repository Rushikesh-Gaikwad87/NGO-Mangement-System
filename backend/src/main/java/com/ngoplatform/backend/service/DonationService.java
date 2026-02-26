package com.ngoplatform.backend.service;

import com.ngoplatform.backend.dto.DonationRequest;
import com.ngoplatform.backend.entity.Donation;
import com.ngoplatform.backend.entity.NGO;
import com.ngoplatform.backend.exception.ResourceNotFoundException;
import com.ngoplatform.backend.repository.DonationRepository;
import com.ngoplatform.backend.repository.NGORepository;
import org.springframework.stereotype.Service;

@Service
public class DonationService {

    private final DonationRepository donationRepository;
    private final NGORepository ngoRepository;

    public DonationService(DonationRepository donationRepository, NGORepository ngoRepository) {
        this.donationRepository = donationRepository;
        this.ngoRepository = ngoRepository;
    }

    public Donation create(DonationRequest request) {
        NGO ngo = ngoRepository.findById(request.getNgoId())
                .orElseThrow(() -> new ResourceNotFoundException("NGO not found for id: " + request.getNgoId()));

        Donation donation = new Donation();
        donation.setNgo(ngo);
        donation.setDonorName(request.getDonorName());
        donation.setEmail(request.getEmail());
        donation.setAmount(request.getAmount());
        donation.setPaymentMethod(request.getPaymentMethod());

        return donationRepository.save(donation);
    }
}
