# Our app inside ChatGPT

`https://torontogadgets.com/mcp` is a read-only MCP server (plain HTTP, no sign-in, no sessions) that lets
ChatGPT search the live shop, show product cards and link to our product pages. Payment stays on our site.

- `worker/mcp.ts`: the protocol, the three tools and their descriptions.
- `shop/assistant.mjs`: what the tools answer (search, details with delivery, software check).
- `shop/assistant-widget.mjs`: the product cards. Change `WIDGET_URI` (v1 to v2) whenever the page changes.
- `test/assistant.test.mjs`: runs the real Worker with a pretend Square.

It uses the same one-minute copy of the shop as the website, so stock and prices match. Nothing about the
person or the question is saved. Links carry `?ref=chatgpt`, a row in D1 `ref_links`, so orders from the
app show on the private count page.

Listing in ChatGPT's directory: OpenAI asks for a token at `/.well-known/openai-apps-challenge`. Put it in
`public/.well-known/openai-apps-challenge` as plain text and deploy.
Rules (read 2027-01-02): https://developers.openai.com/apps-sdk/app-submission-guidelines
