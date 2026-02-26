package com.mercearia.pontocerto.config;

import java.io.IOException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import com.mercearia.pontocerto.services.CustomUserDetailsService;
import com.mercearia.pontocerto.services.JwtService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    private static final Logger log = LoggerFactory.getLogger(JwtAuthFilter.class);

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String token = extractToken(request);

        if (token != null) {
            processAuthentication(token, request, response);
        }

        filterChain.doFilter(request, response);
    }

    // 1) Extração do token
    private String extractToken(HttpServletRequest request) {

        // 1. Authorization header
        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }

        // 2. Cookie 'jwt'
        if (request.getCookies() != null) {
            for (var cookie : request.getCookies()) {
                if ("jwt".equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }

        return null;
    }

    // 2) Processamento da autenticação
    private void processAuthentication(
            String token,
            HttpServletRequest request,
            HttpServletResponse response
    ) throws IOException {

        try {
            String username = jwtService.extractUsername(token);

            if (username == null
                    || SecurityContextHolder.getContext().getAuthentication() != null) {
                return;
            }

            var userDetails = userDetailsService.loadUserByUsername(username);

            if (!userDetails.isEnabled()) {
                respondUserDisabled(username, response);
                return;
            }

            authenticateIfValid(token, userDetails, request);

        } catch (Exception e) {
            log.debug("Token JWT inválido ou expirado (ignorado): {}", e.getMessage());
        }
    }

    // 3) Resposta para usuário desativado
    private void respondUserDisabled(String username, HttpServletResponse response) throws IOException {
        log.warn("Usuário {} está desativado", username);

        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType("application/json");
        response.getWriter().write("{\"error\": \"Usuário desativado\"}");
    }

    // 4) Autenticação
    private void authenticateIfValid(
            String token,
            org.springframework.security.core.userdetails.UserDetails userDetails,
            HttpServletRequest request
    ) {

        if (!jwtService.isTokenValid(token, userDetails)) {
            return;
        }

        UsernamePasswordAuthenticationToken authToken
                = new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities()
                );

        authToken.setDetails(
                new WebAuthenticationDetailsSource().buildDetails(request)
        );

        SecurityContextHolder.getContext().setAuthentication(authToken);
    }
}
