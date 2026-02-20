package com.example.demo.web;

import com.example.demo.config.JwtProperties;
import com.example.demo.security.CookieUtil;
import com.example.demo.security.JwtService;
import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final JwtService jwtService;
    private final CookieUtil cookieUtil;
    private final JwtProperties jwtProps;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;

    public AuthController(
            JwtService jwtService,
            CookieUtil cookieUtil,
            JwtProperties jwtProps,
            AuthenticationConfiguration authenticationConfiguration,
            UserDetailsService userDetailsService
    ) throws Exception {
        this.jwtService = jwtService;
        this.cookieUtil = cookieUtil;
        this.jwtProps = jwtProps;
        this.authenticationManager = authenticationConfiguration.getAuthenticationManager();
        this.userDetailsService = userDetailsService;
    }

    public record LoginRequest(String email, String password) {}

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        try {
            var token = new UsernamePasswordAuthenticationToken(req.email(), req.password());
            authenticationManager.authenticate(token);

            var user = userDetailsService.loadUserByUsername(req.email());
            String access = jwtService.createAccessToken(user);
            String refresh = jwtService.createRefreshToken(user);

            HttpHeaders headers = new HttpHeaders();
            cookieUtil.setAccessCookie(headers, access, Duration.ofMinutes(jwtProps.getAccessTokenMinutes()));
            cookieUtil.setRefreshCookie(headers, refresh, Duration.ofDays(jwtProps.getRefreshTokenDays()));

            return ResponseEntity.ok().headers(headers).body(Map.of("ok", true));
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(401).body("invalid credentials");
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@CookieValue(name = "refresh_token", required = false) String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            return ResponseEntity.status(401).body("no refresh token");
        }

        try {
            var jws = jwtService.parse(refreshToken);
            if (!jwtService.isType(jws, "refresh")) {
                return ResponseEntity.status(401).body("invalid refresh token type");
            }

            String username = jwtService.subject(jws);
            var user = userDetailsService.loadUserByUsername(username);

            String newAccess = jwtService.createAccessToken(user);
            // 最小版：refreshはローテーションしない（必要ならここで新refresh発行も可能）
            HttpHeaders headers = new HttpHeaders();
            cookieUtil.setAccessCookie(headers, newAccess, Duration.ofMinutes(jwtProps.getAccessTokenMinutes()));

            return ResponseEntity.ok().headers(headers).body(Map.of("ok", true));
        } catch (JwtException e) {
            return ResponseEntity.status(401).body("refresh token expired/invalid");
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        HttpHeaders headers = new HttpHeaders();
        cookieUtil.clearAuthCookies(headers);
        return ResponseEntity.ok().headers(headers).body(Map.of("ok", true));
    }
}