# Movement Atlas

An interactive watch movement field guide. Follow power from the Sellita SW200-1's mainspring through the escapement to the hands and calendar, or open a separate schematic for each of the four calibers.

The illustrations group the working assemblies and represent characteristic finishes. Use the linked manufacturer literature for exact part locations and workshop drawings. The Grand Seiko 9F view illustrates the 9F82 used in the SBGV245.

## Development

Install dependencies with `npm ci`. Run `npm run dev`. Run public access and routing checks with `npm test`.

## Production

The `watchmove` Cloudflare Worker serves `watchmove.dazhang.app`. The site is public. Cloudflare Workers Builds should use the repository root, production branch `main`, and deploy command `npx wrangler deploy`.
