package com.example.demo.security;

import com.example.demo.config.CookieProperties;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
public class CookieUtil {

    private final CookieProperties cookieProps;

    public CookieUtil(CookieProperties cookieProps) {
        this.cookieProps = cookieProps;
    }

    public void setAccessCookie(HttpHeaders headers, String jwt, Duration maxAge) {
        headers.add(HttpHeaders.SET_COOKIE, buildCookie("access_token", jwt, maxAge, "/", true));
    }

    public void setRefreshCookie(HttpHeaders headers, String jwt, Duration maxAge) {
        // refreshはrefreshエンドポイントにだけ送る（攻撃面を減らす）
        headers.add(HttpHeaders.SET_COOKIE, buildCookie("refresh_token", jwt, maxAge, "/api/auth/refresh", true));
    }

    public void clearAuthCookies(HttpHeaders headers) {
        headers.add(HttpHeaders.SET_COOKIE, buildCookie("access_token", "", Duration.ZERO, "/", true));
        headers.add(HttpHeaders.SET_COOKIE, buildCookie("refresh_token", "", Duration.ZERO, "/api/auth/refresh", true));
    }

    private String buildCookie(String name, String value, Duration maxAge, String path, boolean httpOnly) {
        StringBuilder sb = new StringBuilder();
        sb.append(name).append("=").append(value == null ? "" : value).append(";");
        sb.append(" Path=").append(path).append(";");
        sb.append(" Max-Age=").append(Math.max(0, maxAge.getSeconds())).append(";");
        sb.append(" SameSite=Lax;");
        if (cookieProps.isSecure()) sb.append(" Secure;");
        if (httpOnly) sb.append(" HttpOnly;");
        return sb.toString();
    }
}