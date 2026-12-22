# The whole application in one image: the API and the site
FROM eclipse-temurin:17-jdk AS build
WORKDIR /build
COPY back-end/.mvn .mvn
COPY back-end/mvnw back-end/pom.xml ./
# Windows can change the line endings, and then Linux does not run the script
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY back-end/src src
# GitHub Actions runs the tests, because they need Docker
RUN ./mvnw -B -q package -DskipTests
# Separate files start faster than one jar with everything inside
RUN java -Djarmode=tools -jar target/guardian-*.jar extract --destination app && mv app/guardian-*.jar app/app.jar

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /build/app .
COPY front-end/web site
ENV SPRING_PROFILES_ACTIVE=prod \
    SITE_LOCATION=file:/app/site/ \
    TZ=Europe/Lisbon
USER 1000
EXPOSE 8080
CMD ["java", "-XX:MaxRAMPercentage=60", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-jar", "app.jar"]
