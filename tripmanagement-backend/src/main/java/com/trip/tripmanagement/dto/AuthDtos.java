package com.trip.tripmanagement.dto;

import jakarta.validation.constraints.*;

public class AuthDtos {

    public static class RegisterRequest {
        @NotBlank(message = "Full name is required")
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Valid email is required")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        private String password;

        private String phone;

        @Min(value = 1, message = "Age must be positive")
        @Max(value = 120, message = "Age must be realistic")
        private Integer age;

        private String gender;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }
        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }
    }

    public static class LoginRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Valid email is required")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class ForgotPasswordRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Valid email is required")
        private String email;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
    }

    public static class ResetPasswordRequest {
        @NotBlank(message = "Token is required")
        private String token;

        @NotBlank(message = "New password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        private String newPassword;

        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    }

    public static class ProfileUpdateRequest {
        @NotBlank(message = "Full name is required")
        private String fullName;
        private String phone;
        private Integer age;
        private String gender;
        private String lifeStage;
        private String travelPersonality;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }
        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }
        public String getLifeStage() { return lifeStage; }
        public void setLifeStage(String lifeStage) { this.lifeStage = lifeStage; }
        public String getTravelPersonality() { return travelPersonality; }
        public void setTravelPersonality(String travelPersonality) { this.travelPersonality = travelPersonality; }
    }

    public static class UserProfileResponse {
        private Integer userId;
        private String fullName;
        private String email;
        private String phone;
        private Integer age;
        private String gender;
        private String role;
        private String lifeStage;
        private String travelPersonality;

        public UserProfileResponse() {}

        public UserProfileResponse(Integer userId, String fullName, String email, String phone,
                                   Integer age, String gender, String role, String lifeStage, String travelPersonality) {
            this.userId = userId;
            this.fullName = fullName;
            this.email = email;
            this.phone = phone;
            this.age = age;
            this.gender = gender;
            this.role = role;
            this.lifeStage = lifeStage;
            this.travelPersonality = travelPersonality;
        }

        public Integer getUserId() { return userId; }
        public void setUserId(Integer userId) { this.userId = userId; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }
        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getLifeStage() { return lifeStage; }
        public void setLifeStage(String lifeStage) { this.lifeStage = lifeStage; }
        public String getTravelPersonality() { return travelPersonality; }
        public void setTravelPersonality(String travelPersonality) { this.travelPersonality = travelPersonality; }
    }

    public static class AuthResponse {
        private String token;
        private UserProfileResponse user;

        public AuthResponse(String token, UserProfileResponse user) {
            this.token = token;
            this.user = user;
        }

        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
        public UserProfileResponse getUser() { return user; }
        public void setUser(UserProfileResponse user) { this.user = user; }
    }
}
