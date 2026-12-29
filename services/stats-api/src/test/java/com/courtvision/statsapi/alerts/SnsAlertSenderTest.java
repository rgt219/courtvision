package com.courtvision.statsapi.alerts;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.sns.SnsClient;
import software.amazon.awssdk.services.sns.model.PublishRequest;

class SnsAlertSenderTest {

    static final String TOPIC = "arn:aws:sns:us-east-1:123456789012:courtvision-alerts";

    @Test
    void regionOf_readsTheRegionFromTheArn() {
        assertThat(SnsAlertSender.regionOf(TOPIC)).isEqualTo(Region.US_EAST_1);
    }

    @Test
    void regionOf_somethingElse_fails() {
        assertThatThrownBy(() -> SnsAlertSender.regionOf("courtvision-alerts"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Not an SNS topic ARN");
    }

    @Test
    void send_publishesTheSubjectAndBodyToTheTopic() {
        SnsClient sns = mock(SnsClient.class);
        new SnsAlertSender(sns, TOPIC).send("CourtVision: 1 error on 1 address", "body");

        ArgumentCaptor<PublishRequest> request =
                ArgumentCaptor.forClass(PublishRequest.class);
        verify(sns).publish(request.capture());
        assertThat(request.getValue().topicArn()).isEqualTo(TOPIC);
        assertThat(request.getValue().subject())
                .isEqualTo("CourtVision: 1 error on 1 address");
        assertThat(request.getValue().message()).isEqualTo("body");
    }
}
