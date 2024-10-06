# # Stage 1: Build the Angular app
# FROM node:20.11-alpine3.18 AS build
# WORKDIR /usr/pr_frondend
# RUN npm install -g @angular/cli@18.2.3
# COPY package*.json ./
# RUN npm install
# COPY . .
# RUN npm run build:prod

# # Stage 2: Serve the Angular app using NGINX
# FROM nginx:alpine
# COPY --from=build /usr/pr_frondend/dist/psycho-realm/browser /usr/share/nginx/html
# COPY ./nginx.conf /etc/nginx/nginx.conf
# EXPOSE 4210
# CMD ["nginx", "-g", "daemon off;"]


# Stage 1: Build the Angular app
FROM node:20.11-alpine3.18 AS build
WORKDIR /usr/pr_frondend
RUN npm install -g @angular/cli@18.2.3
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build:prod

# Stage 2: Copy the build artifacts
FROM alpine:3.18
WORKDIR /usr/share/nginx/html
COPY --from=build /usr/pr_frondend/dist/psycho-realm/browser .
