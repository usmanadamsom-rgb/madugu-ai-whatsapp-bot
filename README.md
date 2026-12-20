# MADUGU_12$! AI — WhatsApp + GPT starter

This is a starter backend that receives WhatsApp Cloud API text messages, sends them to OpenAI's Responses API, and replies to the user on WhatsApp.

## What it does
- General-purpose Hausa/English AI chat, not sales-only.
- Uses a friendly, natural conversational style.
- Keeps a short temporary conversation history per sender.
- Receives messages through a Meta webhook and sends replies through WhatsApp Cloud API.

## Important
- This is starter code, not a finished production bot.
- Chat memory is stored in RAM and is lost when the server restarts.
- Add persistent storage, webhook signature validation, rate limits, abuse protection, monitoring, and privacy disclosures before public launch.
- Keep API tokens in hosting environment variables. Never commit `.env` or secret keys to GitHub.
- OpenAI API usage is billed separately from ChatGPT subscriptions.
- WhatsApp business messaging rules and customer-service window/template rules apply. Use this for user-initiated conversations and follow Meta policy.

## 1. Put files in GitHub
Create/open your repository `madugu-ai-whatsapp-bot` and upload:
- `index.js`
- `package.json`
- `.env.example`
- `README.md`

Do not upload a real `.env` file or keys.

## 2. Create OpenAI API key
Go to https://platform.openai.com/api-keys and create an API key.
Add billing/usage limits in your OpenAI platform account as needed.

## 3. Set up WhatsApp Cloud API
Use Meta's official Cloud API setup:
https://developers.facebook.com/docs/whatsapp/cloud-api/get-started

You will need:
- WhatsApp access token
- Phone Number ID
- Meta app with WhatsApp configured
- Webhook subscription to the `messages` field

## 4. Deploy the server
Deploy this repository to a Node.js hosting provider that supports a public HTTPS web service.
Build command: `npm install`
Start command: `npm start`

Add these environment variables in the hosting dashboard, using the values from `.env.example`:
- `OPENAI_API_KEY`
- `OPENAI_MODEL` (choose a model available to your API account)
- `WHATSAPP_TOKEN`
- `PHONE_NUMBER_ID`
- `VERIFY_TOKEN` (make your own secret phrase)
- `GRAPH_API_VERSION` (current Graph API version from Meta docs)
- `PORT` (usually provided automatically by hosting)

## 5. Connect Meta webhook
Your callback URL should be:
`https://YOUR-HOST-DOMAIN/webhook`

Verify token must exactly match the `VERIFY_TOKEN` you set in hosting.
Verify/save, then subscribe to `messages`.

## 6. Test
Send a text message from another WhatsApp account to the Cloud API test/business number.
The webhook should reach your server, GPT should generate a reply, and WhatsApp should deliver it.

## Official docs
- OpenAI Responses API: https://developers.openai.com/api/docs/guides/text
- OpenAI JavaScript SDK: https://developers.openai.com/api/docs/libraries
- WhatsApp Cloud API: https://developers.facebook.com/docs/whatsapp/cloud-api/overview
