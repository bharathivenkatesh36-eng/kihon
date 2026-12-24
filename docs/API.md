# API
| Method | Path | Auth | Result |
|---|---|---|---|
| POST | /api/auth/register, /login | no | `{user}` and session cookie |
| POST | /api/auth/logout | no | 204 |
| GET | /api/auth/me | cookie | `{user}` or 401 |
| GET, POST | /api/onboarding/placement | optional | questions / score |
| POST, PATCH | /api/onboarding/complete, /profile | yes | `{user}` |
| GET | /api/paths | optional | `{paths:[{level,content,startedAt}]}` |
| POST | /api/paths/:level/start | yes | `{user}`; idempotent |
| POST | /api/sensei | yes | tutor reply |

## Friends and study groups (sign-in required, under /api/social)
`POST /blocks {userId}` · `DELETE /blocks/:userId` · `PATCH|DELETE /groups/:id` (owner) · `POST /groups/:id/owner {userId}` · `GET /me` · `POST /friends {code}` · `PATCH|DELETE /friends/:id` · `POST /groups {name,level,description?}` · `GET /groups/:id` · `POST /groups/:id/invites {userId}` · `POST /groups/:id/respond {accept}` · `PATCH|DELETE /groups/:id/members/:userId` · `GET /groups/:id/messages?before=` · `POST /groups/:id/messages {body}`

## Reports (sign-in required)
`POST /api/reports {entityType: USER|GROUP|MESSAGE, targetId, reason, description?}` → 201, or 200 `{duplicate:true}` while an earlier report is open. 5 per 10 minutes. There is no endpoint for ordinary users to read reports.

## Migration 20261224020000_reports
Run `npm run db:deploy`. Adds only the `Report` table and its enums.
