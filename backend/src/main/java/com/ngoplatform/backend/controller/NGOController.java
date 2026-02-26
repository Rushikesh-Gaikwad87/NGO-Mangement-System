package com.ngoplatform.backend.controller;

import com.ngoplatform.backend.dto.ApiMessageResponse;
import com.ngoplatform.backend.dto.VerificationStatusUpdateRequest;
import com.ngoplatform.backend.entity.NGO;
import com.ngoplatform.backend.service.NGOService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ngos")
public class NGOController {

    private final NGOService ngoService;

    public NGOController(NGOService ngoService) {
        this.ngoService = ngoService;
    }

    @GetMapping
    public ResponseEntity<List<NGO>> getAllNgos() {
        return ResponseEntity.ok(ngoService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<NGO> getNgoById(@PathVariable Long id) {
        return ResponseEntity.ok(ngoService.getById(id));
    }

    @PutMapping("/{id}/verification-status")
    public ResponseEntity<NGO> updateVerificationStatus(@PathVariable Long id,
                                                         @Valid @RequestBody VerificationStatusUpdateRequest request) {
        return ResponseEntity.ok(ngoService.updateVerificationStatus(id, request.getVerificationStatus()));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<ApiMessageResponse> approveNgoById(@PathVariable Long id) {
        NGO updated = ngoService.approveById(id);
        return ResponseEntity.ok(new ApiMessageResponse("NGO approved", updated.getId()));
    }

    @DeleteMapping("/{id}/reject")
    public ResponseEntity<ApiMessageResponse> rejectNgoById(@PathVariable Long id) {
        NGO updated = ngoService.rejectById(id);
        return ResponseEntity.ok(new ApiMessageResponse("NGO rejected", updated.getId()));
    }
}
