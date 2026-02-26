package com.mercearia.pontocerto.service;

import com.mercearia.pontocerto.services.EmailService;
import jakarta.mail.MessagingException;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.mail.javamail.JavaMailSender;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

class EmailServiceTest {

    @Test
    @DisplayName("Envio HTML simulado não lança exceção")
    void enviaEmailHtmlMockado() throws MessagingException {
        JavaMailSender sender = Mockito.mock(JavaMailSender.class);
        TemplateEngine engine = Mockito.mock(TemplateEngine.class);
        Mockito.when(engine.process(Mockito.eq("email-welcome"), Mockito.any(Context.class))).thenReturn("<html>ok</html>");
        MimeMessage mime = new MimeMessage(Session.getInstance(new java.util.Properties()));
        Mockito.when(sender.createMimeMessage()).thenReturn(mime);
        Mockito.doNothing().when(sender).send(Mockito.any(MimeMessage.class));
        EmailService service = new EmailService(sender, engine);
        org.springframework.test.util.ReflectionTestUtils.setField(service, "fromEmail", "no-reply@example.com");

        assertDoesNotThrow(() -> service.sendEmailHtmlSync(
                "user@example.com",
                "Assunto",
                "email-welcome",
                Map.of("name", "User", "year", "2025"),
                1,
                10
        ));
    }
}
