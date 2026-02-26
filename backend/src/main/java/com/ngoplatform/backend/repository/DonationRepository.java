package com.ngoplatform.backend.repository;

import com.ngoplatform.backend.entity.Donation;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DonationRepository extends JpaRepository<Donation, Long> {
}
