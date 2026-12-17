FROM maven:3.9.11-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src src
RUN --mount=type=secret,id=maven_ca set -eu; \
    if [ -f /run/secrets/maven_ca ]; then \
        cp "$JAVA_HOME/lib/security/cacerts" /tmp/maven-cacerts; \
        keytool -importcert -noprompt -alias maven-build-ca -file /run/secrets/maven_ca \
            -keystore /tmp/maven-cacerts -storepass changeit; \
        export MAVEN_OPTS="${MAVEN_OPTS:-} -Djavax.net.ssl.trustStore=/tmp/maven-cacerts"; \
    fi; \
    mvn --batch-mode --no-transfer-progress -DskipTests package; \
    rm -f /tmp/maven-cacerts

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/task-api-postgres.jar app.jar
ENV TASK_BIND_ADDRESS=0.0.0.0
USER 10001
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
