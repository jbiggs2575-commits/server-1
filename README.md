# Server 1

This is a separate copy of the Biggs Pools API. It keeps the existing product
and user endpoints, runs on port `4001` by default, and uses the
`biggs-pools-server-1` database name in its example configuration so it does not
silently point at the original database.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to your own MongoDB connection string. Keep `.env` private.
3. Install and start the API:

   ```bash
   npm install
   npm start
   ```

   Use `npm run dev` to restart the server automatically while developing.
4. Open `http://localhost:4001/health` to check that it is running.
5. Run `npm run seed` to add sample products to an empty products collection.

The server stores new passwords as salted hashes and never returns password
fields from user endpoints. Existing plaintext passwords are upgraded to hashes
on the first successful sign-in. Leave the password field blank when editing an
account to keep its current password; enter a new one to change it.
