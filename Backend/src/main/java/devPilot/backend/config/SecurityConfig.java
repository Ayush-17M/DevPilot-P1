package devPilot.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;

import lombok.RequiredArgsConstructor;

@Configuration 
@EnableWebSecurity 
@RequiredArgsConstructor 
public class SecurityConfig {
  
  @Bean
  SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http.
         csrf(csrf -> csrf.disable())
         .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
         .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                     "/api/auth/login-url",
                     "/oauth2/**",
                     "/login/oauth2/**",
                     "/error")
                .permitAll()
                .requestMathchers(HttpMethod.OPTIONS,"/**").permitAll()
                .requestMathchers("/api/**").authenticated()
                .anyRequest().permitAll()
         )
         .exceptionHandling(exception -> exception.authenticationEntrypoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
  }
}