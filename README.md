# Voyager – Trip Management System

**Plan smarter. Travel better. Make every journey yours.**

Voyager is a full-stack trip management and travel planning platform that helps travelers discover destinations, customize itineraries, explore accommodations and activities, calculate trip expenses, and manage bookings through a unified interface.

**Live Demo:** https://voyager-tms-nine.vercel.app

---

## Features

### Trip Planning
- Discover destinations and curated travel experiences.
- Create personalized multi-day itineraries.
- Choose from different trip categories.
- Customize hotels, dining, activities, and transportation.
- Manage travelers and trip preferences.
- View itemized trip expenses and dynamic pricing.

### Travel Catalogue
- Explore destinations, hotels, and accommodations.
- Discover restaurants and dining options.
- Browse activities and experiences.
- Explore available transportation options.
- View seasonal travel recommendations.

### Booking & Management
- Manage trip plans and bookings.
- Maintain traveler information.
- Track booking and payment statuses.
- Generate downloadable e-tickets and printable itineraries.
- Manage saved trips through a personalized dashboard.

### User & Group Features
- Secure registration and login.
- JWT-based authentication and role-based authorization.
- Wishlist and favorite destinations.
- Create and join group trips using invitation codes.
- Submit reviews and ratings.
- Receive in-app notifications.

### Administration
- Manage travel catalogues.
- View and manage users.
- Monitor bookings and payment information.
- Access administrative dashboard functionality.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router DOM 7 |
| HTTP Client | Axios |
| Backend | Java 17, Spring Boot 3.5 |
| Security | Spring Security, JWT, BCrypt |
| ORM | Hibernate, Spring Data JPA |
| Database | PostgreSQL |
| Payment Integration | Razorpay |
| Transport Integrations | irctc.dev, Duffel, Bus/Cab provider adapters |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Database Hosting | Render PostgreSQL |

---

## Application Architecture

Voyager follows a client-server architecture. The React frontend communicates with REST APIs exposed by the Spring Boot backend, which handles authentication, business logic, pricing, booking workflows, and database operations.

```mermaid
flowchart TD
    A["Traveler / Admin"] --> B["React + Vite Frontend"]
    B --> C["Axios API Client"]
    C --> D["Spring Boot REST API"]

    D --> E["Spring Security + JWT"]
    D --> F["Controllers"]
    F --> G["Service Layer"]
    G --> H["Repositories - Spring Data JPA"]
    H --> I[("PostgreSQL Database")]

    G --> J["External API Providers"]
    J --> K["Razorpay"]
    J --> L["Railway Data API"]
    J --> M["Duffel / Bus / Cab Providers"]

    B -. Hosted on .-> N["Vercel"]
    D -. Hosted on .-> O["Render"]
    I -. Hosted on .-> P["Render PostgreSQL"]
```

### Backend Structure

The backend follows a layered architecture:

- **Controller:** Handles REST API requests.
- **Service:** Implements application and business logic.
- **Repository:** Handles database operations.
- **Entity:** Defines database models and relationships.
- **DTO:** Structures API request and response data.
- **Security:** Handles JWT authentication and authorization.
- **Provider:** Integrates external travel service providers.

### Security
- Stateless authentication using JWT.
- BCrypt password hashing.
- Role-based access control for users and administrators.
- Protected API endpoints.
- HMAC-based payment signature and webhook verification.

---

## External Integrations

| Integration | Purpose | Current Status |
|---|---|---|
| Razorpay | Payment processing | Configurable; test/unavailable mode by default |
| irctc.dev | Railway data and train search | Configurable; ticket booking disabled |
| Duffel | Flight search and offer revalidation | Requires API token |
| Bus Providers | Bus search | Requires partner credentials |
| Cab Providers | Cab search | Requires partner credentials |

**Note:** External integrations depend on provider credentials and configuration. Razorpay live payments are not enabled by default. Railway ticket booking is disabled; `irctc.dev` is a third-party railway data provider, not the official IRCTC booking platform.

---

## Getting Started

Follow these instructions to run Voyager locally.

### Prerequisites

Make sure you have installed:

- Java 17 or later
- Node.js 18 or later
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/neha-nupur/TMS.git
cd TMS
```

### 2. Configure PostgreSQL

Create a PostgreSQL database:

```sql
CREATE DATABASE trip_management;
```

### 3. Configure the Backend

Navigate to the backend directory:

```bash
cd tripmanagement-backend
```

Create a local `.env` file using the provided example:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the required environment variables:

```env
DATABASE_URL=jdbc:postgresql://localhost:5432/trip_management
DATABASE_USER=your_postgres_username
DATABASE_PASSWORD=your_postgres_password
JWT_SECRET=your_secure_random_secret
```

Use your own PostgreSQL credentials and a securely generated JWT secret. Never commit `.env` files.

Start the backend:

**Windows:**
```powershell
.\mvnw.cmd spring-boot:run
```

**Linux / macOS:**
```bash
./mvnw spring-boot:run
```

Backend URL: http://localhost:8081

### 4. Configure the Frontend

Open a new terminal:

```bash
cd trip-frontend
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

The Vite development server proxies `/api` requests to the local Spring Boot backend.

---

## Deployment

Voyager uses the following production architecture:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Render PostgreSQL |

### Frontend – Vercel

- Root Directory: `trip-frontend`
- Build Command: `npm run build`
- Output Directory: `dist`

Environment variable:

```env
VITE_API_BASE_URL=https://tripmanagement.onrender.com/api
```

### Backend – Render

The backend is deployed using Docker.

Required environment variables:

```env
DATABASE_URL=
DATABASE_USER=
DATABASE_PASSWORD=
JWT_SECRET=
CORS_ALLOWED_ORIGINS=
```

Optional integrations can be enabled by configuring their respective provider credentials and feature flags.

**Important:** Never publish production credentials, API keys, database passwords, or JWT secrets.

---

## Project Structure

```text
TMS/
│
├── Database/
│
├── trip-frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   └── services/
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
│
├── tripmanagement-backend/
│   ├── src/main/java/com/trip/tripmanagement/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── exception/
│   │   ├── provider/
│   │   ├── repository/
│   │   ├── security/
│   │   ├── seed/
│   │   └── service/
│   ├── src/main/resources/
│   ├── Dockerfile
│   ├── .env.example
│   └── pom.xml
│
├── .gitignore
└── README.md
```

---

## Future Improvements

- Production-ready email and SMS notifications.
- Live payment processing and automated refund workflows.
- Authorized flight, railway, bus, and cab booking partnerships.
- Expanded automated unit and integration testing.
- Frontend performance optimization and code splitting.

---

## Contributing

Contributions, suggestions, and feedback are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push the branch.
5. Open a Pull Request.

---

## Project Notice

Voyager is developed for educational and learning purposes. External integrations and certain booking functionalities depend on third-party services, credentials, and authorization.
