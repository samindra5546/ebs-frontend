# OTA B2C Admin Project Overview

The application integrates several core modules, including Accounting, Cash On Delivery (COD), Customer Relationship Management (CRM), Flight, Greetings, Group Fare, Insurance, Tour, and Visa. Each module is tailored to specific business needs, providing functionalities such as transaction management, customer interactions, flight bookings, and visa processing. Below is an overview of the application's architecture, including core and supporting modules:

## Core Modules

- **Flight**: Offers functionalities for flight bookings, ticketing, and flight-related operations, supported by specialized components and hooks.
- **Cash On Delivery (COD)**: Handles COD transactions, inquiries, and payments, featuring dedicated components and hooks for managing COD processes.
- **Greetings**: Manages greeting inquiries and bookings, including components for reservations and inquiry management.
- **Group Fare**: Handles group fare inquiries, bookings, and supplier management, featuring inquiry and reservation components.
- **Insurance**: Manages insurance inquiries, bookings, and interactions with suppliers, equipped with dedicated components and hooks.
- **Tour**: Manages tour bookings, inquiries, and package management, supported by components for bookings, policies, and inquiries.
- **Visa**: Handles visa inquiries, bookings, and visa type management, with components for inquiry response and report generation.
- **Customer Relationship Management (CRM)**: Facilitates customer interactions, support requests, and leads management with CRM-specific components and pages.
- **Accounting**: Manages financial transactions, reports, and vouchers, equipped with custom components and hooks for various accounting operations.

## Supporting Modules

- **Common**: Contains shared components, hooks, and pages used across the application, facilitating code reuse and consistency.
- **Constants**: Defines global constants for API endpoints, environment variables, and configuration settings, centralizing configuration management.
- **Context**: Provides context providers for global state management, including theme settings, user authentication, and real-time communication.
- **Utilities**: Offers general utility functions for cross-cutting concerns like formatting, encryption, and API request handling, enhancing code maintainability.
- **SCSS**: Employs Sass for styling, organized into partials for base styles, components, layout, and themes, enabling a cohesive and customizable design system.
- **Icons and Images**: Organizes graphical resources used throughout the application, ensuring easy management and access to visual assets.

## Project Setup Guide

#### Start the development server:

- npm: `npm run dev`
- yarn: `yarn dev`

#### Build the app for production:

- npm: `npm run build`
- yarn: `yarn build`

#### Preview the production build:

- npm: `npm run preview`
- yarn: `yarn preview`

#### Lint your JavaScript files:

- npm: `npm run lint`
- yarn: `yarn lint`

#### Format `.js`, `.jsx`, and `.scss` files:

- npm: `npm run format`
- yarn: `yarn format`
