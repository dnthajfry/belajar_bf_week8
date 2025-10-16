This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Week 8 – API Security

This module covers practical hardening for your backend. Each point includes a short tip and a minimal example.

### CORS

- Configure an allow-list and avoid `*` in production.
- Example (Next.js API route):

```ts
// src/lib/cors.ts
import type { NextApiRequest, NextApiResponse } from "next";

const ALLOWED_ORIGINS = ["http://localhost:3000", process.env.NEXT_PUBLIC_APP_URL].filter(Boolean) as string[];

export function applyCors(req: NextApiRequest, res: NextApiResponse) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return true;
  }
  return false;
}
```

### Input Sanitization

- Validate and sanitize at the edge; never trust client input.
- Example using simple trimming and length limits:

```ts
// src/lib/validation.ts
export function sanitizeString(input: unknown, max = 200) {
  if (typeof input !== "string") return "";
  const trimmed = input.trim();
  return trimmed.slice(0, max);
}
```

### SQL Injection Prevention

- Always use parameterized queries (or an ORM). Avoid string concatenation.
- Example (generic):

```ts
// db.query("SELECT * FROM products WHERE id = ?", [id])
```

### Security Headers

- Use a small, safe default set:
  - `Content-Security-Policy`
  - `X-Content-Type-Options: nosniff`
  - `Strict-Transport-Security`
  - `Referrer-Policy`
  - `X-Frame-Options: DENY`
- Example (Next.js middleware):

```ts
// src/middleware.ts
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  return res;
}
```

### ENV Management

- Never commit secrets. Load via `.env.local` and validate on boot.
- Example with runtime validation:

```ts
// src/lib/env.ts
const required = ["NEXT_PUBLIC_APP_URL"] as const;
type RequiredKeys = typeof required[number];

export const env: Record<RequiredKeys, string> = required.reduce((acc, key) => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing env: ${key}`);
  acc[key] = value;
  return acc;
}, {} as Record<RequiredKeys, string>);
```

Production checklist:
- Set strict CORS allow-list.
- Validate and sanitize all inputs.
- Use parameterized DB queries.
- Send security headers at the edge.
- Validate required ENV vars at startup; rotate secrets regularly.
