package com.mercearia.pontocerto.services;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Async 
    public void sendEmailHtml(String to, String subject, String templateName, Map<String, Object> variables)
            throws MessagingException {

        Context context = new Context();
        context.setVariables(variables);
        String htmlBody = templateEngine.process(templateName, context);

        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, "utf-8");

        helper.setText(htmlBody, true);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setFrom(fromEmail);

        mailSender.send(mimeMessage);
    }

    /**
     * Envia email de forma síncrona com tentativas de retry.
     * Faz até `maxAttempts` tentativas com `delayMs` milissegundos entre elas.
     */
    public void sendEmailHtmlSync(String to, String subject, String templateName, Map<String, Object> variables,
            int maxAttempts, long delayMs) throws MessagingException {
        int attempt = 0;
        while (true) {
            try {
                Context context = new Context();
                context.setVariables(variables);
                String htmlBody = templateEngine.process(templateName, context);

                MimeMessage mimeMessage = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, "utf-8");

                helper.setText(htmlBody, true);
                helper.setTo(to);
                helper.setSubject(subject);
                helper.setFrom(fromEmail);

                mailSender.send(mimeMessage);
                return; // sucesso
            } catch (MessagingException mex) {
                attempt++;
                if (attempt >= maxAttempts) {
                    throw mex;
                }
                try {
                    Thread.sleep(delayMs);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    throw new MessagingException("Interrupted while retrying email send", ie);
                }
            }
        }
    }
}
