package soa.config;

import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.DefaultResponseErrorHandler;
import org.springframework.web.client.RestTemplate;

@Configuration
public class GatewayConfig {

    @Bean
    @LoadBalanced
    public RestTemplate restTemplate() {

        RestTemplate restTemplate = new RestTemplate();

        restTemplate.setErrorHandler(
            new DefaultResponseErrorHandler() {
                @Override
                public boolean hasError(
                        org.springframework.http.client.ClientHttpResponse response) {
                    return false;
                }
            }
        );

        return restTemplate;
    }
}
