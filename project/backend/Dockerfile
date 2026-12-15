# Build the Spring Boot application with Maven and Java 17.
FROM maven:3.9-eclipse-temurin-17-alpine AS build
WORKDIR /workspace
COPY backend/pom.xml ./backend/pom.xml
RUN mvn -f backend/pom.xml -B dependency:go-offline
COPY backend/src ./backend/src
RUN mvn -f backend/pom.xml -B clean package -DskipTests

# Run the packaged application on a minimal Java runtime.
FROM eclipse-temurin:17-jre-alpine AS runtime
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /workspace/backend/target/steam-backend-0.1.0.jar /app/app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
