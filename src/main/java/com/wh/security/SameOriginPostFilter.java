package com.wh.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;

/** Blocks cross-site form/API POSTs (CSRF) while keeping the app's custom session auth. */
@Component
public class SameOriginPostFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.setHeader("X-Frame-Options", "DENY");
        response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
        response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
        if (!"POST".equalsIgnoreCase(request.getMethod())) {
            chain.doFilter(request, response);
            return;
        }

        String origin = request.getHeader("Origin");
        if (origin == null || origin.isBlank()) origin = request.getHeader("Referer");
        if (!isSameOrigin(origin, request.getHeader("Host"))) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Cross-origin request rejected");
            return;
        }

        response.setHeader("Cache-Control", "no-store");
        chain.doFilter(request, response);
    }

    private static boolean isSameOrigin(String source, String hostHeader) {
        if (source == null || hostHeader == null || hostHeader.isBlank()) return false;
        try {
            URI uri = new URI(source);
            String scheme = uri.getScheme();
            if (!uri.isAbsolute() || uri.getRawUserInfo() != null || uri.getHost() == null) return false;
            String originHost = uri.getHost().toLowerCase(Locale.ROOT);
            int port = uri.getPort();
            String authority = originHost + (port == -1 ? "" : ":" + port);
            String expected = hostHeader.trim().toLowerCase(Locale.ROOT);
            if (authority.equals(expected)) return true;
            return port == -1 && (("https".equalsIgnoreCase(scheme) && expected.equals(originHost + ":443"))
                    || ("http".equalsIgnoreCase(scheme) && expected.equals(originHost + ":80")));
        } catch (URISyntaxException ex) {
            return false;
        }
    }
}
