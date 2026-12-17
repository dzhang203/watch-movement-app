# Movement Atlas

An interactive watch movement field guide. Follow power from the Sellita SW200-1's mainspring through the escapement to the hands and calendar, or open a separate schematic for each of the four calibers.

The illustrations group the working assemblies and represent characteristic finishes. Use the linked manufacturer literature for exact part locations and workshop drawings. The Grand Seiko 9F view uses the 9F62 as a representative family member.

## Development

Install dependencies with `npm ci`. Create an ignored `.dev.vars` file containing a local `SITE_PASSWORD` and a random `SESSION_SECRET` of at least 32 characters, then run `npm run dev`. Run authentication and routing checks with `npm test`.

## Production

The `watchmove` Cloudflare Worker serves `watchmove.dazhang.app`. Store `SITE_PASSWORD` and `SESSION_SECRET` as Worker runtime secrets. Cloudflare Workers Builds should use the repository root, production branch `main`, and deploy command `npx wrangler deploy`.
