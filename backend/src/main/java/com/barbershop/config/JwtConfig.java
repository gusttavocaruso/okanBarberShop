package com.barbershop.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app.jwt")
@Getter
@Setter
public class JwtConfig {

    private String secret;
    private long expirationMs = 86400000; // 24h default
    private long refreshExpirationMs = 604800000; // 7 days
    private String issuer = "barbershop-system";
}
