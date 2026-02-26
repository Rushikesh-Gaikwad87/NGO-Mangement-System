package com.ngoplatform.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class NgoRegistrationRequest {

    @NotBlank
    @Size(max = 180)
    private String ngoName;

    @NotBlank
    @Size(max = 100)
    private String registrationNumber;

    @NotBlank
    @Size(max = 80)
    private String category;

    @NotBlank
    @Size(max = 600)
    private String description;

    @NotBlank
    @Size(max = 120)
    private String contactPerson;

    @NotBlank
    @Size(max = 30)
    private String phoneNumber;

    @Email
    @NotBlank
    @Size(max = 180)
    private String email;

    @NotBlank
    @Size(max = 320)
    private String address;

    @Size(max = 255)
    private String logoUrl;

    @Size(max = 255)
    private String verificationDocumentUrl;

    public String getNgoName() {
        return ngoName;
    }

    public void setNgoName(String ngoName) {
        this.ngoName = ngoName;
    }

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getContactPerson() {
        return contactPerson;
    }

    public void setContactPerson(String contactPerson) {
        this.contactPerson = contactPerson;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getLogoUrl() {
        return logoUrl;
    }

    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }

    public String getVerificationDocumentUrl() {
        return verificationDocumentUrl;
    }

    public void setVerificationDocumentUrl(String verificationDocumentUrl) {
        this.verificationDocumentUrl = verificationDocumentUrl;
    }
}
