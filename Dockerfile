FROM node:20.10.0-alpine
# Set the working directory to /app
WORKDIR /app

# Copy package.json and package-lock.json to /app
COPY . .
# Install dependencies

RUN npm install -f

# Copy the remaining app files to /app
#COPY . .
# Build the app
RUN npm run build

RUN npm i -g serve

# Expose port 3000 for the container
EXPOSE 3000

# Start the app
CMD ["serve","-s","build"]