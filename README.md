# Members API

Simple CRUD API for members built with Node.js, TypeScript, Express, MongoDB, and Mongoose.

## Member Fields

Each member has:

- `firstName`
- `lastName`
- `phone`
- `email`

## Setup

```bash
npm install
```

Create a `.env` file if you want to override the defaults:

```env
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://localhost:27017/members
FRONTEND_URL=http://localhost:3000
```

## Run

```bash
npm run dev
```

Default URL: `http://localhost:3001`

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server with nodemon |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled app |

## Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | API health check |
| `GET` | `/health/db` | MongoDB health check |
| `POST` | `/api/members` | Create a member |
| `GET` | `/api/members` | List members |
| `GET` | `/api/members/:memberId` | Get one member |
| `PATCH` | `/api/members/:memberId` | Update a member |
| `DELETE` | `/api/members/:memberId` | Delete a member |

## Examples

Create a member:

```bash
curl -X POST http://localhost:3001/api/members \
  -H "Content-Type: application/json" \
  -d "{\"firstName\":\"John\",\"lastName\":\"Doe\",\"phone\":\"+27123456789\",\"email\":\"john@example.com\"}"
```

Update a member:

```bash
curl -X PATCH http://localhost:3001/api/members/MEMBER_ID \
  -H "Content-Type: application/json" \
  -d "{\"phone\":\"+27987654321\"}"
```

Delete a member:

```bash
curl -X DELETE http://localhost:3001/api/members/MEMBER_ID
```
