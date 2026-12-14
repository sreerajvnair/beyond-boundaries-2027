FROM nginx:alpine

# Set timezone
ENV TZ=Asia/Kolkata

# Remove default NGINX website files
RUN rm -rf /usr/share/nginx/html/*

# Copy website files
COPY website/ /usr/share/nginx/html/

# Expose HTTP port
EXPOSE 80

# Start NGINX
CMD ["nginx", "-g", "daemon off;"]
