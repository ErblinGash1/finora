# Architecture
- **Money**: integer minor units everywhere (`Int` columns, signed `Transaction.amount`). `src/lib/money.ts` parses decimal strings without floats and converts currencies with BigInt. Rates are manual reference values, not live. `Int` caps a single amount at about 21.4M major units; move columns to `BigInt` if that is a concern.
- **Auth**: email + password (bcrypt, cost 12), signed JWT in an httpOnly SameSite cookie (`jose`). Every query is scoped by `userId` from the session, never from client input. Ownership of referenced accounts and categories is re-checked server-side.
- **Transfers**: two legs written in one `prisma.$transaction` (`src/server/transfers.ts`) sharing a `transferGroupId`.
- **Balances / stats**: computed from stored rows (`src/server/balances.ts`), never hardcoded.
- **Layers**: `app/api/*` (HTTP + validation with Zod) → `server/*` (business logic) → `lib/db`. Route errors go through `lib/http.ts`.
- **Insights (planned)**: a rule-based engine behind an `InsightProvider` interface so an AI provider can be added later.
