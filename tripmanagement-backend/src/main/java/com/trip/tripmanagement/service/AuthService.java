package com.trip.tripmanagement.service;

import com.trip.tripmanagement.dto.AuthDtos.*;
import com.trip.tripmanagement.entity.LoginHistory;
import com.trip.tripmanagement.entity.PasswordResetToken;
import com.trip.tripmanagement.entity.User;
import com.trip.tripmanagement.entity.UserOtpVerification;
import com.trip.tripmanagement.exception.ApiException;
import com.trip.tripmanagement.repository.LoginHistoryRepository;
import com.trip.tripmanagement.repository.PasswordResetTokenRepository;
import com.trip.tripmanagement.repository.UserOtpVerificationRepository;
import com.trip.tripmanagement.repository.UserRepository;
import com.trip.tripmanagement.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final int LOCK_MINUTES = 15;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final UserOtpVerificationRepository otpRepository;
    private final LoginHistoryRepository loginHistoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            UserOtpVerificationRepository otpRepository,
            LoginHistoryRepository loginHistoryRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.otpRepository = otpRepository;
        this.loginHistoryRepository = loginHistoryRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String normalizedEmail = req.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(req.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setPhone(req.getPhone());
        user.setAge(req.getAge());
        user.setGender(req.getGender());
        user.setRole("USER");
        user.setEnabled(true);

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        return new AuthResponse(token, toProfile(saved));
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        String normalizedEmail = req.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail).orElse(null);
        if (user == null) {
            recordLogin(null, normalizedEmail, "FAILED", "Unknown email");
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        if (user.getEnabled() != null && !user.getEnabled()) {
            recordLogin(user, normalizedEmail, "FAILED", "Account disabled");
            throw new ApiException(HttpStatus.FORBIDDEN, "This account has been disabled.");
        }

        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(LocalDateTime.now())) {
            recordLogin(user, normalizedEmail, "LOCKED", "Account temporarily locked");
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                    "Account temporarily locked due to repeated failed attempts. Try again after " + user.getLockedUntil());
        }

        if (user.getPasswordHash() == null || user.getPasswordHash().isBlank()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED,
                    "Legacy account requires a password setup. Please use Forgot Password to set your password.");
        }

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            int attempts = (user.getFailedLoginAttempts() == null ? 0 : user.getFailedLoginAttempts()) + 1;
            user.setFailedLoginAttempts(attempts);
            if (attempts >= MAX_FAILED_ATTEMPTS) {
                user.setLockedUntil(LocalDateTime.now().plusMinutes(LOCK_MINUTES));
                user.setFailedLoginAttempts(0);
            }
            userRepository.save(user);
            recordLogin(user, normalizedEmail, "FAILED", "Invalid password");
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);
        recordLogin(user, normalizedEmail, "SUCCESS", "JWT issued");

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toProfile(user));
    }

    private void recordLogin(User user, String email, String status, String reason) {
        LoginHistory entry = new LoginHistory();
        entry.setUser(user);
        entry.setEmail(email);
        entry.setStatus(status);
        entry.setReason(reason);
        loginHistoryRepository.save(entry);
    }

    @Transactional
    public Map<String, String> forgotPassword(ForgotPasswordRequest req) {
        String normalizedEmail = req.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail).orElse(null);
        if (user == null) {
            return Map.of("message", "If an account exists for that email, a reset token has been generated.");
        }

        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUser(user);
        resetToken.setToken(UUID.randomUUID().toString());
        resetToken.setExpiresAt(LocalDateTime.now().plusMinutes(30));
        resetToken.setUsed(false);
        tokenRepository.save(resetToken);

        return Map.of(
                "message", "Password reset token generated (sandbox mode).",
                "resetToken", resetToken.getToken()
        );
    }

    @Transactional
    public Map<String, String> resetPassword(ResetPasswordRequest req) {
        PasswordResetToken resetToken = tokenRepository.findByToken(req.getToken())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid password reset token."));

        if (Boolean.TRUE.equals(resetToken.getUsed()) || resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Password reset token has expired or already been used.");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        tokenRepository.save(resetToken);

        return Map.of("message", "Password has been reset successfully. You can now log in.");
    }

    public User getAuthenticatedUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Authenticated user not found."));
    }

    public UserProfileResponse getProfile(String email) {
        return toProfile(getAuthenticatedUser(email));
    }

    @Transactional
    public UserProfileResponse updateProfile(String email, ProfileUpdateRequest req) {
        User user = getAuthenticatedUser(email);
        user.setFullName(req.getFullName().trim());
        user.setPhone(req.getPhone());
        user.setAge(req.getAge());
        user.setGender(req.getGender());
        user.setLifeStage(req.getLifeStage());
        user.setTravelPersonality(req.getTravelPersonality());
        return toProfile(userRepository.save(user));
    }

    @Transactional
    public Map<String, Object> sendOtp(String email, SendOtpRequest req) {
        User user = getAuthenticatedUser(email);
        String channel = req.getChannel().trim().toUpperCase();
        if (!"EMAIL".equals(channel) && !"PHONE".equals(channel)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Channel must be EMAIL or PHONE.");
        }

        long recentCount = otpRepository.countByUserUserIdAndCreatedAtAfter(
                user.getUserId(), LocalDateTime.now().minusHours(1));
        if (recentCount >= 5) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                    "OTP rate limit exceeded. Please wait before requesting another code.");
        }

        String target = "EMAIL".equals(channel)
                ? user.getEmail()
                : (req.getTarget() != null && !req.getTarget().isBlank() ? req.getTarget().trim() : user.getPhone());
        if (target == null || target.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Phone number is required for PHONE verification.");
        }
        if ("PHONE".equals(channel) && (user.getPhone() == null || user.getPhone().isBlank())) {
            user.setPhone(target);
            userRepository.save(user);
        }

        String code = String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
        UserOtpVerification otp = new UserOtpVerification();
        otp.setUser(user);
        otp.setChannel(channel);
        otp.setTarget(target);
        otp.setOtpHash(passwordEncoder.encode(code));
        otp.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        otp.setVerified(false);
        otp.setAttempts(0);
        otpRepository.save(otp);

        return Map.of(
                "message", "Verification OTP generated for " + channel + " (TEST/SANDBOX delivery).",
                "channel", channel,
                "expiresInMinutes", 10,
                "sandboxOtp", code
        );
    }

    @Transactional
    public UserProfileResponse verifyOtp(String email, VerifyOtpRequest req) {
        User user = getAuthenticatedUser(email);
        String channel = req.getChannel().trim().toUpperCase();
        UserOtpVerification latest = otpRepository
                .findTopByUserUserIdAndChannelOrderByCreatedAtDesc(user.getUserId(), channel)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "No OTP found for " + channel));

        if (Boolean.TRUE.equals(latest.getVerified())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This OTP has already been used.");
        }
        if (latest.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OTP has expired. Please request a new one.");
        }
        int attempts = latest.getAttempts() == null ? 0 : latest.getAttempts();
        if (attempts >= 5) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Too many invalid OTP attempts. Request a new OTP.");
        }
        if (!passwordEncoder.matches(req.getOtp().trim(), latest.getOtpHash())) {
            latest.setAttempts(attempts + 1);
            otpRepository.save(latest);
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid OTP code.");
        }

        latest.setVerified(true);
        otpRepository.save(latest);
        if ("EMAIL".equals(channel)) {
            user.setEmailVerified(true);
        } else if ("PHONE".equals(channel)) {
            user.setPhoneVerified(true);
        }
        return toProfile(userRepository.save(user));
    }

    public List<LoginHistory> getLoginHistory(String email) {
        User user = getAuthenticatedUser(email);
        return loginHistoryRepository.findTop20ByUserUserIdOrderByCreatedAtDesc(user.getUserId());
    }

    public UserProfileResponse toProfile(User user) {
        return new UserProfileResponse(
                user.getUserId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getAge(),
                user.getGender(),
                user.getRole() != null ? user.getRole() : "USER",
                user.getLifeStage(),
                user.getTravelPersonality(),
                Boolean.TRUE.equals(user.getEmailVerified()),
                Boolean.TRUE.equals(user.getPhoneVerified())
        );
    }
}
