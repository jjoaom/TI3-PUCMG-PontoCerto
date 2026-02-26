package com.mercearia.pontocerto.security;

import com.mercearia.pontocerto.config.JwtAuthFilter;
import com.mercearia.pontocerto.services.JwtService;
import com.mercearia.pontocerto.services.CustomUserDetailsService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import jakarta.servlet.FilterChain;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

class JwtAuthFilterTest {

    @Test
    @DisplayName("Filter segue a chain mesmo sem cookie")
    void filter_sem_cookie_continua_chain() throws Exception {
        JwtService jwtService = Mockito.mock(JwtService.class);
        CustomUserDetailsService uds = Mockito.mock(CustomUserDetailsService.class);
        JwtAuthFilter filter = new JwtAuthFilter(jwtService, uds);

        HttpServletRequest req = Mockito.mock(HttpServletRequest.class);
        HttpServletResponse res = Mockito.mock(HttpServletResponse.class);
        FilterChain chain = Mockito.mock(FilterChain.class);

        Mockito.when(req.getCookies()).thenReturn(null);

        filter.doFilter(req, res, chain);
        Mockito.verify(chain, Mockito.times(1)).doFilter(req, res);
    }
}
