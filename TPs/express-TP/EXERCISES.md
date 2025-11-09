Express.js exercises added to the project

This file documents the exercises that were implemented beyond TP2 (registration/auth).

1) Response methods
- `/examples/send` — demonstrates `res.send()`
- `/examples/json` — demonstrates `res.json()`
- `/examples/sendfile` — demonstrates `res.sendFile()` (serves `public/examples.txt`)
- `/examples/download` — demonstrates `res.download()` (downloads `examples.txt`)

2) POST request / Creating a resource
- GET `/groceries` — shows a form to create a grocery and lists groceries stored in MongoDB
- POST `/groceries` — creates a grocery in MongoDB; responds with status 201 and redirects to `/groceries`. The server logs `req.body` (so if body parser is missing you'd see `undefined`, but this app uses `express.urlencoded()` so the body will be available).

3) Query parameters
- GET `/search?page=2&limit=3` — returns JSON showing parsed query parameters: `{ page, limit }`.

4) MongoDB Schemas
- `models/Grocery.js` — Grocery Mongoose schema (name, quantity, createdAt)
- The app demonstrates saving and listing groceries via Mongoose.

5) ExpressJS - Templating
- GET `/first_template` — renders `views/first_view.pug`, a simple Pug form demo.

Notes
- The exercises are minimal and meant for learning. The grocery data is persisted in your MongoDB (`MONGODB_URI` in `.env`).
- To try them, run the server and visit the routes listed above.
