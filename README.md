# Simple Listing API

A lightweight REST API built with Node.js and Express for managing listings using in-memory storage.

## Getting Started

### Prerequisites

- Node.js 18+

### Installation

```bash
npm install
```

### Running the Server

```bash
npm start
```

The server starts on `http://localhost:3000` by default. Set the `PORT` environment variable to change the port.

### Running Tests

```bash
npm test
```

## API Endpoints

| Method   | Path                  | Description               |
| -------- | --------------------- | ------------------------- |
| `GET`    | `/`                   | API information            |
| `GET`    | `/api/listings`       | List all listings          |
| `GET`    | `/api/listings/:id`   | Get a single listing       |
| `POST`   | `/api/listings`       | Create a new listing       |
| `PUT`    | `/api/listings/:id`   | Full update of a listing   |
| `PATCH`  | `/api/listings/:id`   | Partial update of a listing|
| `DELETE` | `/api/listings/:id`   | Delete a listing           |

## Listing Schema

```json
{
  "id": "uuid",
  "title": "string (required)",
  "description": "string (optional, defaults to \"\")",
  "price": "number (required, >= 0)",
  "createdAt": "ISO 8601 timestamp",
  "updatedAt": "ISO 8601 timestamp"
}
```

## Examples

### Create a listing

```bash
curl -X POST http://localhost:3000/api/listings \
  -H "Content-Type: application/json" \
  -d '{"title": "Vintage Chair", "description": "A nice vintage chair", "price": 49.99}'
```

### Get all listings

```bash
curl http://localhost:3000/api/listings
```

### Update a listing

```bash
curl -X PUT http://localhost:3000/api/listings/<id> \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Chair", "description": "Updated description", "price": 59.99}'
```

### Partially update a listing

```bash
curl -X PATCH http://localhost:3000/api/listings/<id> \
  -H "Content-Type: application/json" \
  -d '{"price": 39.99}'
```

### Delete a listing

```bash
curl -X DELETE http://localhost:3000/api/listings/<id>
```

## Project Structure

```
.
├── src/
│   ├── app.js              # Express app setup and middleware
│   ├── server.js            # Server entry point
│   ├── store.js             # In-memory data store
│   └── routes/
│       └── listings.js      # Listing CRUD route handlers
├── test/
│   └── api.test.js          # Integration tests
├── package.json
└── README.md
```

## Notes

- Data is stored in memory and will be lost when the server restarts.
- No authentication or authorization is implemented.
