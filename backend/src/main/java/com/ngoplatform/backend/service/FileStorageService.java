package com.ngoplatform.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class FileStorageService {

    private final String uploadDir = "../images/";

    public FileStorageService() {
        // Create upload directory if it doesn't exist
        try {
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory!", e);
        }
    }

    public String storeFile(MultipartFile file, String subDir) {
        try {
            // Validate file
            if (file.isEmpty()) {
                throw new RuntimeException("Cannot store empty file");
            }

            // Generate unique filename
            String originalFileName = file.getOriginalFilename();
            String fileExtension = "";
            if (originalFileName != null && originalFileName.contains(".")) {
                fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
            }
            
            String fileName = UUID.randomUUID().toString() + fileExtension;

            // Create subdirectory if it doesn't exist
            Path subDirPath = Paths.get(uploadDir, subDir);
            if (!Files.exists(subDirPath)) {
                Files.createDirectories(subDirPath);
            }

            // Save file
            Path targetPath = subDirPath.resolve(fileName);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            // Return the URL path that can be served by the static resource handler
            return "/images/" + subDir + "/" + fileName;

        } catch (IOException e) {
            throw new RuntimeException("Failed to store file: " + e.getMessage(), e);
        }
    }

    public boolean deleteFile(String filePath) {
        try {
            if (filePath != null && filePath.startsWith("/images/")) {
                String relativePath = filePath.substring("/images/".length());
                Path path = Paths.get(uploadDir, relativePath);
                return Files.deleteIfExists(path);
            }
            return false;
        } catch (IOException e) {
            System.err.println("Failed to delete file: " + filePath + " - " + e.getMessage());
            return false;
        }
    }

    public boolean fileExists(String filePath) {
        try {
            if (filePath != null && filePath.startsWith("/images/")) {
                String relativePath = filePath.substring("/images/".length());
                Path path = Paths.get(uploadDir, relativePath);
                return Files.exists(path);
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }
}