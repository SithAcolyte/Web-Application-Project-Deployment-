# Dublin Flight Operations & Fleet Management

## Overview

Dublin Flight Operations & Fleet Management is a web application developed as part of the Web Application Development module at the National College of Ireland.

The application provides an interactive platform for managing aircraft, recording flight operations, monitoring maintenance statuses and visualizing fleet statistics.

## Features

- Interactive fleet management dashboard.
- Database containing 16 aircraft across four aircraft categories.
- Aircraft category filtering.
- Flight logging and deletion.
- Aircraft maintenance status management.
- Flight hours and fuel consumption statistics.
- Interactive data visualizations using Chart.js.
- Server-side input and data validation.
- Contact inquiry API.
- REST API for database retrieval and manipulation.

## Technologies Used

### Frontend

- HTML5
- CSS3
- JavaScript
- EJS
- Chart.js
- Fetch API

### Backend

- Node.js
- Express.js
- Express Validator
- CORS
- dotenv

### Database

- MongoDB
- Mongoose

## Prerequisites

Before running the application, ensure that the following software is installed:

- Node.js
- npm
- MongoDB Community Server or access to MongoDB Atlas

## Installation

1. Download and extract the project folder.
2. Open the project folder in a terminal.
3. Install the required dependencies:

   `npm install`

4. Create a `.env` file using the provided `.env.example` file as a template.
5. Configure the MongoDB connection.

## Environment Variables

The `.env` file should contain the following configuration:

    MONGODB_URI=mongodb://127.0.0.1:27017/fleet_management
    PORT=3000

For MongoDB Atlas, replace the local MongoDB URI with your own connection string.

Do not share or commit database credentials.

## Running the Application

Ensure that MongoDB is running or that your MongoDB Atlas instance is accessible.

Start the application using:

    npm start

Open a web browser and navigate to:

    http://localhost:3000

The application automatically initializes the aircraft dataset during startup.

## Project Structure

    flight_operations_app/
    ├── public/
    │   └── styles.css
    ├── views/
    │   ├── partials/
    │   │   ├── footer.ejs
    │   │   ├── head.ejs
    │   │   └── header.ejs
    │   ├── contact.ejs
    │   └── index.ejs
    ├── database.js
    ├── server.js
    ├── package.json
    ├── package-lock.json
    ├── .env.example
    ├── .gitignore
    └── README.md

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/fleet | Retrieve fleet data and statistics |
| PATCH | /api/v1/fleet/:tail_number/status | Update aircraft maintenance status |
| GET | /api/v1/flights | Retrieve flight records |
| POST | /api/v1/flights | Create a flight record |
| DELETE | /api/v1/flights/:id | Delete a flight record |
| POST | /api/v1/contact | Submit a contact inquiry |

## Database Structure

The application uses three MongoDB collections:

- **Aircraft:** Stores aircraft specifications, registrations, maintenance statuses and flight hours.
- **Flights:** Stores flight records, departure and arrival airports, flight durations and fuel consumption.
- **Contact Inquiries:** Stores contact form submissions received through the API.

## Author

**Jamie Sisk**

Student ID: 25305913

Institution: National College of Ireland

Course: Bachelors (Honours) In Computing

Module: Web Application Development

Academic Year: 2026/2027

## References

- Node.js — https://nodejs.org/
- Express.js — https://expressjs.com/
- MongoDB — https://www.mongodb.com/docs/
- Mongoose — https://mongoosejs.com/docs/
- Chart.js — https://www.chartjs.org/docs/
- EJS — https://ejs.co/

## Academic Purpose

This application was developed for educational purposes as part of the Web Application Development final project at the National College of Ireland.


## Sample Test Data (For Verification)

To test flight logging, contact submissions, and server-side validation without needing to look up aviation codes, you can use the following sample inputs:

### Valid Airport Pairs (ICAO + Optional IATA)

| Airport | ICAO (Required, 4 letters) | IATA (Optional, 3 letters) |
|---|---|---|
| Dublin Airport | `EIDW` | `DUB` |
| London Heathrow | `EGLL` | `LHR` |
| Paris Charles de Gaulle | `LFPG` | `CDG` |
| Amsterdam Schiphol | `EHAM` | `AMS` |
| New York JFK | `KJFK` | `JFK` |

### Regional Airfields (Testing Blank Optional IATA)

- **Weston Airport:** Departure/Arrival ICAO `EIWT`, leave IATA blank
- **Abbeyshrule Aerodrome:** Departure/Arrival ICAO `EIAB`, leave IATA blank
- **Kerry Airport:** Departure/Arrival ICAO `EIKY` (optional IATA `KIR` or blank)

### Contact Dispatch Inquiry Example (`/contact`)

- **Your Name:** `Alex Murphy`
- **Email Address:** `alex.murphy@example.com`
- **Subject:** `Aircraft Charter & Fuel Availability`
- **Message:** `Requesting confirmation of EI-NCI availability and fuel uplift for a morning departure from EIDW to EGLL.`

### Validation Test Cases

- **Invalid ICAO format:** Enter `DUB` (3 letters) or `1234` (digits) in an ICAO field to verify the 4-letter alphabetical validation rule.
- **Invalid duration/fuel:** Enter `0` or `-1` in Duration or Fuel Burned to verify positive numeric validation.
- **Invalid contact email:** Enter `alex.murphy` without a domain on the Contact page to verify email format validation. in Duration or Fuel Burned to verify positive numeric validation.