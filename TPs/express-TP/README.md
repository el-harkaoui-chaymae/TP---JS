# Express TP2 (Registration + Passport authentication)

This small demo implements:

- User registration stored in MongoDB (Mongoose)
- Password hashing with bcrypt
- Local authentication with `passport-local`
- Pug templates for views
- Tailwind CSS via CDN for styling
- A protected `/books` page (books stored in a local variable)

## Where files are

- `app.js` — main Express app and routes
- `models/User.js` — Mongoose user model
- `views/` — Pug templates
- `public/` — static assets
- `.env.example` — example environment variables

## Setup and run

1. Ensure you have Node.js installed (v16+ recommended).
2. Make sure MongoDB is running locally or use an Atlas URI.
3. In the project folder run:

```powershell
npm install
# copy .env.example to .env and edit if needed
cp .env.example .env
# on Windows PowerShell use:
# copy .env.example .env

npm start
```

4. Open `http://localhost:3000` and register a user, then login to access `/books`.

## Notes

- For production, use a proper session store instead of the default memory store (e.g., `connect-mongo`).
- Tailwind is included via CDN for simplicity; for a real app use a build process.

If you want, I can now run `npm install` and start the server for you (I can run the commands in your terminal). Do you want me to do that now?
