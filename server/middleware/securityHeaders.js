/* eslint-disable @typescript-eslint/no-var-requires */
const helmet = require("helmet");

// Helmet default with moderate CSP sample (tweak per app needs)
const securityHeaders = helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "img-src": ["'self'", "data:", "blob:"],
      "connect-src": ["'self'"],
    },
  },
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  frameguard: { action: "deny" },
});

module.exports = { securityHeaders };


