package com.ngoplatform.backend.service;

import com.ngoplatform.backend.entity.NGO;
import com.ngoplatform.backend.entity.enums.VerificationStatus;
import com.ngoplatform.backend.exception.ResourceNotFoundException;
import com.ngoplatform.backend.repository.NGORepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NGOService {

    private final NGORepository ngoRepository;

    public NGOService(NGORepository ngoRepository) {
        this.ngoRepository = ngoRepository;
    }

    public List<NGO> getAll() {
        return ngoRepository.findAll();
    }

    public NGO getById(Long id) {
        return ngoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("NGO not found for id: " + id));
    }

    public NGO updateVerificationStatus(Long id, VerificationStatus verificationStatus) {
        NGO ngo = getById(id);
        ngo.setVerificationStatus(verificationStatus);
        return ngoRepository.save(ngo);
    }

    public NGO approveById(Long id) {
        return updateVerificationStatus(id, VerificationStatus.VERIFIED);
    }

    public NGO rejectById(Long id) {
        return updateVerificationStatus(id, VerificationStatus.REJECTED);
    }
}
