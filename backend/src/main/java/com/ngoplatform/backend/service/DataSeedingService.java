package com.ngoplatform.backend.service;

import com.ngoplatform.backend.entity.NGO;
import com.ngoplatform.backend.entity.enums.VerificationStatus;
import com.ngoplatform.backend.repository.NGORepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
public class DataSeedingService implements CommandLineRunner {

    private final NGORepository ngoRepository;

    public DataSeedingService(NGORepository ngoRepository) {
        this.ngoRepository = ngoRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        seedDefaultNGOs();
    }

    private void seedDefaultNGOs() {
        // Only seed if database is empty
        if (ngoRepository.count() > 0) {
            System.out.println("Database already contains NGO data. Skipping seeding.");
            return;
        }

        System.out.println("Database is empty. Seeding default NGOs...");

        List<NGO> defaultNGOs = createDefaultNGOs();
        ngoRepository.saveAll(defaultNGOs);

        System.out.println("Successfully seeded " + defaultNGOs.size() + " default NGOs into database.");
    }

    private List<NGO> createDefaultNGOs() {
        return Arrays.asList(
                createNGO(
                        "Green Horizon Initiative",
                        "Environment",
                        "Urban climate resilience through tree cover, lake restoration, and eco-education.",
                        "Bengaluru",
                        "http://localhost:8081/images/logo-env.png",
                        VerificationStatus.VERIFIED
                ),
                createNGO(
                        "Bright Futures Collective",
                        "Education",
                        "Digital-first learning programs that improve educational outcomes for underserved youth.",
                        "Pune",
                        "http://localhost:8081/images/logo-edu.png",
                        VerificationStatus.VERIFIED
                ),
                createNGO(
                        "CareBridge Health Network",
                        "Healthcare",
                        "Community health access with mobile camps, diagnostics, and telemedicine networks.",
                        "Hyderabad",
                        "http://localhost:8081/images/logo-health.png",
                        VerificationStatus.PENDING
                ),
                createNGO(
                        "Shelter First Foundation",
                        "Community",
                        "Emergency shelter and livelihood support for high-risk and disaster-affected families.",
                        "Mumbai",
                        "http://localhost:8081/images/default.png",
                        VerificationStatus.VERIFIED
                )
        );
    }

    private NGO createNGO(String name, String category, String description, 
                         String location, String logoUrl, VerificationStatus status) {
        NGO ngo = new NGO();
        ngo.setName(name);
        ngo.setCategory(category);
        ngo.setDescription(description);
        ngo.setLocation(location);
        ngo.setLogoUrl(logoUrl);
        ngo.setVerificationStatus(status);
        return ngo;
    }
}