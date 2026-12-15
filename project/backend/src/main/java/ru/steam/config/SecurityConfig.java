package ru.steam.config;

import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpMethod;
import ru.steam.user.UserRepository;

@Configuration
public class SecurityConfig {
    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }
    @Bean UserDetailsService userDetailsService(UserRepository users) {
        return email -> users.findByEmailIgnoreCase(email.trim())
                .map(u -> User.withUsername(u.email).password(u.password).roles(switch (u.role) {
                    case "Администратор" -> "ADMIN";
                    case "Модератор" -> "MODERATOR";
                    default -> "CLIENT";
                }).disabled(u.blocked).build())
                .orElseThrow(() -> new UsernameNotFoundException("Пользователь не найден"));
    }
    @Bean SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(auth -> auth
                    .dispatcherTypeMatchers(jakarta.servlet.DispatcherType.ERROR).permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/health", "/api/csrf", "/api/games", "/api/games/*", "/api/genres").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/auth/register", "/api/auth/login").permitAll()
                    .requestMatchers("/api/admin/**").hasRole("ADMIN")
                    .requestMatchers("/api/moderator/**").hasAnyRole("MODERATOR", "ADMIN")
                    .anyRequest().authenticated())
                .formLogin(form -> form.loginProcessingUrl("/api/auth/login")
                        .usernameParameter("email")
                        .successHandler((req,res,auth)->res.setStatus(204))
                        .failureHandler((req,res,ex)->{
                            res.setStatus(401); res.setContentType("application/json;charset=UTF-8");
                            String message = ex instanceof org.springframework.security.authentication.DisabledException ? "Аккаунт заблокирован" : "Неверный email или пароль";
                            res.getWriter().write("{\"message\":\""+message+"\"}");
                        }).permitAll())
                .logout(logout -> logout.logoutUrl("/api/auth/logout").logoutSuccessHandler((req,res,auth)->res.setStatus(204)))
                .requestCache(cache -> cache.disable())
                .exceptionHandling(errors -> errors.authenticationEntryPoint((req,res,ex)->res.sendError(401,"Войдите в аккаунт")))
                .build();
    }
}
