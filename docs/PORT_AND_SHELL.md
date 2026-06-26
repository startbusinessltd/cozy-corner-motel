# Cozy Corner Motel — dev port and CRM shell

- **Local Vite port:** `5200` (strict). Set in `vite.config.ts` and `package.json` script `npm run dev`.
- **Angular iframe URL:** `startbusinessltd-ui` → `environment.templateUrls.cozyCornerMotel` → `http://localhost:5200` (local).
- **CRM landing route:** `/landing/cozy-corner-motel` (and `/landing/cozy-corner-motel/:templateId`).
- **Operation service catalogue:** `TemplateClassificationSeederService` seeds web type `COZY_CORNER_MOTEL`, template name **Cozy Corner Motel**, `routingUri` **`/landing/cozy-corner-motel`**, thumbnail `static/templates/cozy-corner-motel.jpg`.

Restart **sb-operation-service** after adding or changing the thumbnail so the seeder can upload it on first insert.
