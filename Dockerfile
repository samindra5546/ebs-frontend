FROM node:19-alpine3.16
# Set the working directory to /app
WORKDIR /app

# Copy package.json and package-lock.json to /app
COPY . .
# Install dependencies

RUN yarn install

# Copy the remaining app files to /app
#COPY . .
# Build the app
RUN yarn build

RUN npm i -g serve

# Expose port 3000 for the container
EXPOSE 3000

# Start the app
CMD ["serve","-s","build"]