package com.courtvision.statsapi.alerts;

public interface AlertSender {

    void send(String subject, String body);
}
