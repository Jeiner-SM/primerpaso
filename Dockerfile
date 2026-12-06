# ===== Etapa 1: compilar el frontend (Angular) =====
FROM node:22 AS frontend
WORKDIR /web
COPY frontend/package.json ./
RUN npm install --no-audit --no-fund --legacy-peer-deps
COPY frontend/ ./
RUN npm run build

# ===== Etapa 2: compilar el backend (Spring Boot) incluyendo el frontend =====
FROM maven:3.9-eclipse-temurin-17 AS backend
WORKDIR /app
COPY backend/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY backend/src ./src
COPY --from=frontend /web/dist/frontend/browser ./src/main/resources/static
RUN mvn -q -B -DskipTests package

# ===== Etapa 3: imagen final liviana =====
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=backend /app/target/primerpaso-backend-1.0.0.jar app.jar
# Memoria ajustada para planes gratuitos de 512 MB
ENV JAVA_OPTS="-Xmx320m -Xss512k -XX:MaxMetaspaceSize=128m -XX:+UseSerialGC"
EXPOSE 8080
CMD ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
