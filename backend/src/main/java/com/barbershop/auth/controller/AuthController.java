package com.barbershop.auth.controller;

import com.barbershop.auth.dto.GoogleAuthRequest;
import com.barbershop.auth.dto.LoginResponse;
import com.barbershop.auth.dto.UserResponse;
import com.barbershop.auth.entity.User;
import com.barbershop.auth.service.AuthService;
import com.barbershop.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/google")
    public ResponseEntity<ApiResponse<LoginResponse>> authenticateWithGoogle(
            @Valid @RequestBody GoogleAuthRequest request) {
        LoginResponse loginResponse = authService.authenticateWithGoogle(request.getGoogleToken());
        return ResponseEntity.ok(ApiResponse.ok("Autenticação realizada com sucesso", loginResponse));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(
            @AuthenticationPrincipal User user) {
        UserResponse userResponse = authService.getCurrentUser(user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Dados do usuário", userResponse));
    }
}
