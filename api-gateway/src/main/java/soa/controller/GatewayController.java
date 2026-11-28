
package soa.controller;

import java.io.IOException;
import java.net.URI;
import java.util.Enumeration;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

@RestController
public class GatewayController {

    private final RestTemplate restTemplate;

    public GatewayController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @RequestMapping({
        "/users", "/users/**",
        "/rooms", "/rooms/**",
        "/bookings", "/bookings/**"
    })
    public ResponseEntity<byte[]> forwardRequest(
            HttpServletRequest request) throws IOException {

        String path = request.getRequestURI();
        String serviceName;

        if (path.startsWith("/users")) {
            serviceName = "user-service";
        } else if (path.startsWith("/rooms")) {
            serviceName = "room-service";
        } else if (path.startsWith("/bookings")) {
            serviceName = "booking-service";
        } else {
            return ResponseEntity.notFound().build();
        }

        String target = "http://" + serviceName + path;
        String query = request.getQueryString();

        if (query != null && !query.isBlank()) {
            target += "?" + query;
        }

        HttpHeaders headers = new HttpHeaders();
        Enumeration<String> headerNames = request.getHeaderNames();

        while (headerNames != null && headerNames.hasMoreElements()) {
            String name = headerNames.nextElement();

            if (!name.equalsIgnoreCase("host")
                    && !name.equalsIgnoreCase("content-length")
                    && !name.equalsIgnoreCase("connection")
                    && !name.equalsIgnoreCase("transfer-encoding")) {

                Enumeration<String> values = request.getHeaders(name);

                while (values.hasMoreElements()) {
                    headers.add(name, values.nextElement());
                }
            }
        }

        byte[] body = request.getInputStream().readAllBytes();
        HttpMethod method = HttpMethod.valueOf(request.getMethod());

        return restTemplate.execute(
                URI.create(target),
                method,
                clientRequest -> {
                    clientRequest.getHeaders().putAll(headers);

                    if (body.length > 0) {
                        clientRequest.getBody().write(body);
                    }
                },
                clientResponse -> {
                    HttpHeaders responseHeaders = new HttpHeaders();

                    clientResponse.getHeaders().forEach((name, values) -> {
                        if (!name.equalsIgnoreCase("transfer-encoding")
                                && !name.equalsIgnoreCase("content-length")
                                && !name.equalsIgnoreCase("connection")) {
                            responseHeaders.put(name, values);
                        }
                    });

                    byte[] responseBody =
                            clientResponse.getBody().readAllBytes();

                    return ResponseEntity
                            .status(clientResponse.getStatusCode())
                            .headers(responseHeaders)
                            .body(responseBody);
                }
        );
    }
}
