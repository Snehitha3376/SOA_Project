package soa.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import soa.entity.User;
import soa.repository.UserRepository;
import soa.security.JwtService;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private UserService userService;

    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setUserId(1L);
        user.setName("Test User");
        user.setEmail("test@example.com");
        user.setPassword("hashedPassword");
    }

    @Test
    void testCreateUser() {

        user.setPassword("password123"); // ADD THIS LINE

        when(passwordEncoder.encode("password123"))
            .thenReturn("hashedPassword");

        when(userRepository.save(any(User.class)))
            .thenReturn(user);

        User result = userService.createUser(user);

        assertNotNull(result);
        assertEquals("test@example.com", result.getEmail());
        assertEquals("hashedPassword", result.getPassword());

        verify(passwordEncoder).encode("password123");
        verify(userRepository).save(user);
    }

    @Test
    void testLoginSuccess() {

        when(userRepository.findByEmail("test@example.com"))
            .thenReturn(Optional.of(user));

        when(passwordEncoder.matches("password123", "hashedPassword"))
            .thenReturn(true);

        when(jwtService.generateToken("test@example.com"))
            .thenReturn("test.jwt.token");

        String token = userService.login(
            "test@example.com", "password123");

        assertEquals("test.jwt.token", token);
    }

    @Test
    void testLoginInvalidPassword() {

        when(userRepository.findByEmail("test@example.com"))
            .thenReturn(Optional.of(user));

        when(passwordEncoder.matches("wrongPassword", "hashedPassword"))
            .thenReturn(false);

        ResponseStatusException exception =
            assertThrows(ResponseStatusException.class, () ->
                userService.login("test@example.com", "wrongPassword")
            );

        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
        verify(jwtService, never()).generateToken(anyString());
    }

    @Test
    void testLoginUserNotFound() {

        when(userRepository.findByEmail("unknown@example.com"))
            .thenReturn(Optional.empty());

        ResponseStatusException exception =
            assertThrows(ResponseStatusException.class, () ->
                userService.login("unknown@example.com", "password123")
            );

        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }
}
