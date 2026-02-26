package com.ngoplatform.backend.repository;

import com.ngoplatform.backend.entity.NGO;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NGORepository extends JpaRepository<NGO, Long> {
}
