# Voyager - Trip Management System (TMS)

## Overview

Voyager is a full-stack Trip Management System designed to help users discover, explore, and book travel experiences. The platform provides curated trips, hotels, activities, food recommendations, and transportation options through a modern and responsive web interface.

The application is built using Spring Boot, React, PostgreSQL, and deployed on Render.

---

## Features

### User Features

* User Registration and Login
* Browse Available Trips
* Explore Hotels and Accommodations
* View Activities and Experiences
* Discover Local Food Options
* Transportation Information
* Search and Filter Travel Packages
* Contact and Inquiry Submission
* Newsletter Subscription

### Admin Features

* Manage Trips
* Manage Hotels
* Manage Activities
* Manage Food Options
* Manage Transportation Services
* View User Registrations
* Monitor Bookings and Payments

---

## Tech Stack

### Frontend

* React.js
* Vite
* Tailwind CSS
* React Router
* Axios

### Backend

* Spring Boot
* Spring Data JPA
* Hibernate
* REST APIs

### Database

* PostgreSQL

### Deployment

* Render (Backend + Database)

---

## Project Structure

```text
TMS
│
├── trip-frontend
│   ├── src
│   ├── public
│   └── package.json
│
├── tripmanagement-backend
│   ├── src
│   ├── pom.xml
│   └── application.properties
│
└── Database
```

---

## Database Modules

The system currently includes the following entities:

* Users
* Trips
* Hotels
* Activities
* Food
* Transport
* Bookings
* Payments
* Contact Messages
* Subscribers

---

## Local Setup

### Clone Repository

```bash
git clone https://github.com/<your-username>/TMS.git
cd TMS
```

### Backend Setup

```bash
cd tripmanagement-backend
./mvnw spring-boot:run
```

Backend runs on:

```text
http://localhost:8080
```

### Frontend Setup

```bash
cd trip-frontend
npm install
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

---

## Environment Variables

```properties
DATABASE_URL=
DATABASE_USER=
DATABASE_PASSWORD=
PORT=
```

---

## Deployment

The project is deployed using Render:

* Spring Boot Backend
* PostgreSQL Database
* Automatic GitHub Deployment

---

## Screenshots

Add screenshots of:

* Home Page
<img width="1918" height="861" alt="image" src="https://github.com/user-attachments/assets/4a7b07c6-7e27-41fd-b9ff-0770179d6db6" />

* Trips Page
<img width="1918" height="868" alt="image" src="https://github.com/user-attachments/assets/d9e4d64e-62b4-422a-9523-1d0260cb7c82" />
 
* Hotels Page
<img width="1918" height="870" alt="image" src="https://github.com/user-attachments/assets/fc961d4c-9024-46af-8f9f-78f1e829854f" />

* Activities Page
<img width="1918" height="865" alt="image" src="https://github.com/user-attachments/assets/aaedf33a-bf27-4418-9771-c0c97116cf43" />

* Food Page
<img width="1918" height="863" alt="image" src="https://github.com/user-attachments/assets/ecff7aca-e4b0-40d6-9f1e-75c8938b683b" />

* Login & Signup
<img width="1918" height="862" alt="image" src="https://github.com/user-attachments/assets/6bc68902-7f73-487f-98b1-187cf871094d" />
<img width="1918" height="860" alt="image" src="https://github.com/user-attachments/assets/90d88627-3706-4ece-ab84-5873e03dc017" />


* Admin Dashboard
<img width="1918" height="867" alt="image" src="https://github.com/user-attachments/assets/0e2a7eb0-d287-4e07-8595-4b0f1679ff88" />

---

## Future Enhancements

* JWT Authentication
* Role-Based Access Control
* Booking Confirmation Emails
* Payment Gateway Integration
* Wishlist Feature
* Trip Reviews and Ratings
* AI-Based Travel Recommendations
* Admin Analytics Dashboard

---

## Author

**Neha Nupur**

MCA Student | Full Stack Developer 

GitHub: https://github.com/neha-nupur

---

## License

This project is developed for educational and learning purposes.
