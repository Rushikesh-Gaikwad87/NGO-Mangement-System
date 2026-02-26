package com.ngoplatform.backend.dto;

import com.ngoplatform.backend.entity.enums.VerificationStatus;
import jakarta.validation.constraints.NotNull;

public class VerificationStatusUpdateRequest {

    @NotNull
    private VerificationStatus verificationStatus;

    public VerificationStatus getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(VerificationStatus verificationStatus) {
        this.verificationStatus = verificationStatus;
    }
}
