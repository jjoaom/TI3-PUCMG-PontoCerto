package com.mercearia.pontocerto.security;

import com.mercearia.pontocerto.config.CustomAuthenticationEntryPoint;
import org.junit.jupiter.api.Test;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import static org.mockito.Mockito.*;

class CustomAuthenticationEntryPointTest {

    @Test
    void commenceWritesUnauthorizedJson() throws Exception {
        CustomAuthenticationEntryPoint ep = new CustomAuthenticationEntryPoint();
        HttpServletRequest req = mock(HttpServletRequest.class);
        HttpServletResponse res = mock(HttpServletResponse.class);

        var out = new java.io.PrintWriter(new java.io.StringWriter());
        when(res.getWriter()).thenReturn(out);

        ep.commence(req, res, new org.springframework.security.core.AuthenticationException("unauth") {});
        verify(res, times(1)).setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    }
}
