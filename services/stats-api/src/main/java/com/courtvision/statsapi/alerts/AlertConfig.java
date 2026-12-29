package com.courtvision.statsapi.alerts;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class AlertConfig {

    private static final Logger log = LoggerFactory.getLogger(AlertConfig.class);

    @Bean
    AlertSender alertSender(@Value("${courtvision.alerts.topic-arn:}") String topicArn) {
        if (topicArn.isBlank()) {
            log.info("Alerts go to the log: no SNS topic set");
            return new LogAlertSender();
        }
        log.info("Alerts go to the SNS topic {}", topicArn);
        return new SnsAlertSender(topicArn);
    }
}
