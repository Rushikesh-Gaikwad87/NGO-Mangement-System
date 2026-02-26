package com.ngoplatform.backend.repository;

import com.ngoplatform.backend.entity.VolunteerRegistration;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VolunteerRegistrationRepository extends JpaRepository<VolunteerRegistration, Long> {
}
