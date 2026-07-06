FROM node:20-alpine

# Set directory
WORKDIR /usr/src/app

# Copy all application files (HTML, CSS, JS, server)
COPY . .

# Cloud Run defaults to 8080, but respects $PORT environment variable
ENV PORT=8080
EXPOSE 8080

# Execute server
CMD ["node", "server.js"]
