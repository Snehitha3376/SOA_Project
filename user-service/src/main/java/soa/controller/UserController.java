
package soa.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import soa.entity.User;
import soa.service.UserService;
import soa.security.JwtService;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;
    private final JwtService jwtService;

    public UserController(
            UserService userService,
            JwtService jwtService) {

        this.userService = userService;
        this.jwtService = jwtService;
    }

    // Register a new user
    @PostMapping
    public User createUser(@RequestBody User user) {
        return userService.createUser(user);
    }

    // Get user by ID
    @GetMapping("/{userId}")
    public User getUser(@PathVariable Long userId) {
        return userService.getUser(userId);
    }

    // Get currently logged-in user
    @GetMapping("/me")
    public User getCurrentUser(
            @RequestHeader("Authorization") String authHeader) {

        if (authHeader == null ||
                !authHeader.startsWith("Bearer ")) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid authorization header"
            );
        }

        try {
            String token = authHeader.substring(7);

            if (!jwtService.isTokenValid(token)) {
                throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid or expired token"
                );
            }

            String email = jwtService.extractEmail(token);

            return userService.getUserByEmail(email);

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid token"
            );
        }
    }

    // Login and generate JWT
    @PostMapping("/login")
    public Map<String, String> login(
            @RequestBody LoginRequest loginRequest) {

        String token = userService.login(
            loginRequest.email(),
            loginRequest.password()
        );

        return Map.of("token", token);
    }

    public record LoginRequest(
            String email,
            String password) {
    }
}
