package com.courtvision.statsapi.alerts;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

final class LogAlertSender implements AlertSender {

    private static final Logger log = LoggerFactory.getLogger(LogAlertSender.class);

    @Override
    public void send(String subject, String body) {
        log.warn("Alert email (not sent: no SNS topic set)\nSubject: {}\n{}",
                subject, body);
    }
}
