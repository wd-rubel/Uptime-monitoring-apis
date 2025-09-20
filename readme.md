# Uptime Monitoring Backend APIs

A Node.js backend service for monitoring website/server uptime. Each user can track their own URLs and check whether the servers are **Up** or **Down** in real time.

---

## Features
- ✅ **User-wise data tracking** – Allows to check data by user
- 🌐 **Uptime checks** – Monitor any HTTP/HTTPS URL and detect if it’s up or down.
- 🔐 **Token-based authentication** for secure API access.
- 🕒 **Worker process** – Periodically checks links and updates their status.

---

## API Documentation

This section describes the core API endpoints and how to use them.

### User
Endpoints for managing user accounts, including creation, retrieval, updates, and deletion.

| HTTP Method | Endpoint | Description |
| :--- | :--- | :--- |
| **POST** | `/api/users` | Creates a new user. |
| **GET** | `/api/users` | Retrieves a specific user's information. |
| **PUT** | `/api/users` | Updates an existing user's information. |
| **DELETE** | `/api/users` | Deletes a user account. |

**POST /api/users**
* **Headers:** None
* **Request Body:**
    * `firstName` (string, required)
    * `lastName` (string, required)
    * `email` (string, required)
    * `phone` (string, required, unique)
    * `password` (string, required)

**GET /api/users**
* **Headers:** `token` (string, required)
* **Query Parameters:** `phone` (string, required)

### Token
These endpoints are used for creating, viewing, and deleting authentication tokens for users.

| HTTP Method | Endpoint | Description |
| :--- | :--- | :--- |
| **POST** | `/api/tokens` | Creates a new token. |
| **GET** | `/api/tokens` | Retrieves token information. |
| **PUT** | `/api/tokens` | Extends a token's expiry time. |
| **DELETE** | `/api/tokens` | Deletes a token. |

**POST /api/tokens**
* **Headers:** None
* **Request Body:**
    * `phone` (string, required)
    * `password` (string, required)

**GET /api/tokens**
* **Headers:** `token` (string, required)
* **Query Parameters:** `id` (string, required)

### Checks
These endpoints are used for managing uptime checks for URLs.

| HTTP Method | Endpoint | Description |
| :--- | :--- | :--- |
| **POST** | `/api/checks` | Creates a new check. |
| **GET** | `/api/checks` | Retrieves a specific check's information. |
| **PUT** | `/api/checks` | Updates a check's information. |
| **DELETE** | `/api/checks` | Deletes a check. |

**POST /api/checks**
* **Headers:** `token` (string, required)
* **Request Body:**
    * `protocol` (string, required)
    * `url` (string, required)
    * `method` (string, required)


## Error Handling
The API handles errors using standard HTTP status codes and JSON messages.

| Status Code | Message | Description |
| :--- | :--- | :--- |
| **404** | `Your requested url is not found!` | The requested endpoint could not be found. |
| **405** | N/A | The request method is not allowed for the endpoint. |
| **403** | `authentication failure` | Authentication failed. |
| **500** | `server side error` | An internal server error occurred. |