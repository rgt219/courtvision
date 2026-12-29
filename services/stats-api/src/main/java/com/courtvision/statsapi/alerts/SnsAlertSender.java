package com.courtvision.statsapi.alerts;

import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.sns.SnsClient;
import software.amazon.awssdk.services.sns.model.PublishRequest;

final class SnsAlertSender implements AlertSender, AutoCloseable {

    private final SnsClient sns;
    private final String topicArn;

    SnsAlertSender(String topicArn) {
        this(SnsClient.builder().region(regionOf(topicArn)).build(), topicArn);
    }

    SnsAlertSender(SnsClient sns, String topicArn) {
        this.sns = sns;
        this.topicArn = topicArn;
    }

    static Region regionOf(String topicArn) {
        String[] parts = topicArn.split(":");
        if (parts.length != 6 || !parts[0].equals("arn") || !parts[2].equals("sns")) {
            throw new IllegalArgumentException("Not an SNS topic ARN: " + topicArn);
        }
        return Region.of(parts[3]);
    }

    @Override
    public void send(String subject, String body) {
        sns.publish(PublishRequest.builder()
                .topicArn(topicArn)
                .subject(subject)
                .message(body)
                .build());
    }

    @Override
    public void close() {
        sns.close();
    }
}
