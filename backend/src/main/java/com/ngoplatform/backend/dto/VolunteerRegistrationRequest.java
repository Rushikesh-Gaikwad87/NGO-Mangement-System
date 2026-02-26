package com.ngoplatform.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class VolunteerRegistrationRequest {

    private Long ngoId;

    @NotBlank
    @Size(max = 120)
    private String name;

    @Email
    @NotBlank
    @Size(max = 180)
    private String email;

    @NotBlank
    @Size(max = 500)
    private String skills;

    @NotBlank
    @Size(max = 180)
    private String preferredNgoOrCause;

    public Long getNgoId() {
        return ngoId;
    }

    public void setNgoId(Long ngoId) {
        this.ngoId = ngoId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getSkills() {
        return skills;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }

    public String getPreferredNgoOrCause() {
        return preferredNgoOrCause;
    }

    public void setPreferredNgoOrCause(String preferredNgoOrCause) {
        this.preferredNgoOrCause = preferredNgoOrCause;
    }
}
