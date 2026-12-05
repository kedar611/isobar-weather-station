# Weather Station System

**Course:** Full Stack Development - Assignment 4

A server-side web application built with Node.js and Express.js for managing weather stations and their sensor readings.

## Assignment checklist
| Requirement | Where |
|---|---|
| Express routing | `routes/pages.js`, `routes/stations.js`, `routes/api.js` (route params, query strings, modular routers) |
| Middleware | `middleware/logger.js` (custom), `express.urlencoded/json`, `router.param` loader, validation middleware |
| Request-response handling | EJS pages, redirects, JSON API, status codes 200/201/302/400/404/500 |
| Static file serving | `public/` via `express.static` |
| Form processing | Add/edit station, add reading, delete, search/filter - Post/Redirect/Get |
| Server-side validation | `middleware/validate.js` - required fields, ranges, formats, no future dates |
| Error handling | `middleware/errorHandler.js` - 404 + central handler (HTML or JSON) |
| Deployment | `vercel.json` for Vercel and `render.yaml` for Render |

## Run locally
```bash
npm install
npm start        # http://localhost:3000
```

## Routes
| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Dashboard |
| GET | `/stations?q=&status=` | List + search/filter |
| GET/POST | `/stations/new`, `/stations` | Create station |
| GET | `/stations/:id` | Station detail + readings |
| GET/POST | `/stations/:id/edit` | Update station |
| POST | `/stations/:id/delete` | Delete station |
| GET/POST | `/stations/:id/readings/new`, `/stations/:id/readings` | Add reading |
| POST | `/stations/:id/readings/:rid/delete` | Delete reading |
| GET | `/api/health`, `/api/stations`, `/api/stations/:id`, `/api/stations/:id/readings` | JSON API |
| POST | `/api/stations`, `/api/stations/:id/readings` | JSON API create |

## Deploy on Vercel

Import the repository into Vercel and select the directory containing `package.json` and `vercel.json` as the project root. Deploy the project, then open the generated URL and check `/api/health` for a JSON response with `status` set to `ok`.

On Vercel, the JSON store uses the function instance's temporary directory. New or recycled instances can start with the sample data, and changes are local to the instance.

## Deploy on Render
1. Push this folder to a GitHub repository.
2. On https://render.com -> New + -> Web Service -> connect the repo.
3. Runtime: Node, Build command: `npm install`, Start command: `npm start`.
4. Create Web Service. Render gives you a public URL.

Note: on the free tier the filesystem is ephemeral, so data resets to the seed data on restart (fine for a demo).
