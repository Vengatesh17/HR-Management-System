---
name: Replit port URL pattern
description: How to dynamically construct a different-port backend URL from the frontend on Replit.
---

## Rule
On Replit, each port gets its own subdomain prefix. To reach port 8000 from a frontend running on port 5000, replace the port prefix in `window.location.hostname`.

**Why:** Replit's proxy exposes ports as `<port>-<rest-of-slug>.<user>.replit.dev`. The browser cannot access `localhost:8000` directly.

**How to apply:**
```javascript
const getApiBaseUrl = () => {
  if (typeof window !== 'undefined' && window.location) {
    const { hostname, protocol } = window.location;
    if (hostname.includes('replit.dev') || hostname.includes('replit.app')) {
      const parts = hostname.split('-');
      parts[0] = '8000'; // replace port prefix
      return `${protocol}//${parts.join('-')}`;
    }
  }
  return 'http://localhost:8000';
};
```
