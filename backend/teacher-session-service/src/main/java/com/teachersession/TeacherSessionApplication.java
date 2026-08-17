package com.teachersession;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class TeacherSessionApplication {

	public static void main(String[] args) {
		// Programmatically load .env properties into System properties before Spring Boot starts
		String[] searchPaths = {"./", "../../", "../"};
		for (String path : searchPaths) {
			Dotenv dotenv = Dotenv.configure()
					.directory(path)
					.ignoreIfMissing()
					.load();
			dotenv.entries().forEach(entry -> {
				if (System.getProperty(entry.getKey()) == null && System.getenv(entry.getKey()) == null) {
					System.setProperty(entry.getKey(), entry.getValue());
				}
			});
		}

		SpringApplication.run(TeacherSessionApplication.class, args);
	}

}
