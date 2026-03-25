package com.barbershop.auth.service;

import com.barbershop.auth.dto.LoginResponse;
import com.barbershop.auth.dto.UserResponse;
import com.barbershop.auth.entity.User;
import com.barbershop.auth.repository.UserRepository;
import com.barbershop.shared.exception.BusinessException;
import com.barbershop.shared.exception.ResourceNotFoundException;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    @Value("${spring.security.oauth2.client.registration.google.client-id}")
    private String googleClientId;

    @Transactional
    public LoginResponse authenticateWithGoogle(String googleToken) {
        GoogleIdToken.Payload payload = verifyGoogleToken(googleToken);

        String email = payload.getEmail();
        String googleId = payload.getSubject();
        String rawName = (String) payload.get("name");
        final String name = (rawName == null || rawName.isBlank()) ? email.split("@")[0] : rawName;

        User user = userRepository.findByGoogleId(googleId)
                .orElseGet(() -> userRepository.findByEmail(email)
                        .map(existingUser -> {
                            existingUser.setGoogleId(googleId);
                            return userRepository.save(existingUser);
                        })
                        .orElseGet(() -> createNewUser(email, googleId, name)));

        if (!user.getActive()) {
            throw new BusinessException("Conta de usuário está desativada");
        }

        String jwt = jwtService.generateToken(user);

        return LoginResponse.builder()
                .token(jwt)
                .user(UserResponse.fromUser(user))
                .build();
    }

    public UserResponse getCurrentUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        return UserResponse.fromUser(user);
    }

    private GoogleIdToken.Payload verifyGoogleToken(String token) {
        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(), GsonFactory.getDefaultInstance())
                    .setAudience(Collections.singletonList(googleClientId))
                    .build();

            GoogleIdToken idToken = verifier.verify(token);
            if (idToken == null) {
                throw new BusinessException("Token do Google inválido");
            }
            return idToken.getPayload();
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Erro ao verificar token do Google: {}", e.getMessage());
            throw new BusinessException("Falha na autenticação com Google");
        }
    }

    private User createNewUser(String email, String googleId, String name) {
        User newUser = User.builder()
                .email(email)
                .googleId(googleId)
                .name(name)
                .role(User.Role.BARBER)
                .active(true)
                .build();
        return userRepository.save(newUser);
    }
}
