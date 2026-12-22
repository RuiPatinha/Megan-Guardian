package com.m3gan.guardian;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;

// Without the exclusion, Spring creates a default user that is never used here
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class GuardianApplication {

	public static void main(String[] args) {
		SpringApplication.run(GuardianApplication.class, args);
	}

}
