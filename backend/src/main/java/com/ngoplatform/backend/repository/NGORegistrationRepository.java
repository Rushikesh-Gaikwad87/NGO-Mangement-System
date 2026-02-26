package com.ngoplatform.backend.repository;

import com.ngoplatform.backend.entity.NGO;
import com.ngoplatform.backend.entity.NGORegistration;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NGORegistrationRepository extends JpaRepository<NGORegistration, Long> {
    boolean existsByRegistrationNumber(String registrationNumber);
    boolean existsByNgo(NGO ngo);
}
