/* eslint-disable @typescript-eslint/no-var-requires */
const cors = require("cors");
const { env } = require("../config/env");

const allowList = [env.NEXT_PUBLIC_APP_URL];

const corsMiddleware = cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowList.includes(origin)) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
});

module.exports = { corsMiddleware };


