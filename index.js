import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(express.json());

const required = ["OPENAI_API_KEY", "WHATSAPP_TOKEN", "PHONE_NUMBER_ID", "VERIFY_TOKEN", "GRAPH_API_VERSION"];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`Missing environment variable: ${key}`);
    process.exit(1);
  }
}

const ai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const BOT_NAME = process.env.BOT_NAME || "MADUGU_12$! AI";
const MODEL = process.env.OPENAI_MODEL || "gpt-6.3-astra";

// Simple temporary chat memory. It clears when the server restarts.
// Replace with a database (Redis/Postgres) for reliable long-term memory.
const chats = new Map();
const MAX_TURNS = 12;

const instructions = `
You are ${BOT_NAME}, a friendly, natural, human-like WhatsApp AI assistant.
Your purpose is general conversation and helpful assistance, not sales-only customer service.
You can discuss everyday life, education, language, writing, technology, history, geography,
general religious knowledge, creativity, personal advice, and many other ordinary topics.
Answer questions clearly and helpfully. Never pretend to be a human; if asked, say you are an AI
assistant, but speak warmly and naturally rather than stiffly or robotically.
Use Hausa or English according to the user's language. If the user mixes Hausa and English,
you may naturally mix them too. Keep WhatsApp replies readable and not excessively long.
Ask a brief follow-up only when truly needed. Remember the current conversation context.
If you are unsure or a topic needs current facts, say so honestly rather than inventing details.
Do not claim you have performed real-world actions you cannot perform.
`;

async function generateReply(sender, messageText) {
  const history = chats.get(sender) || [];
  const input = [
    ...history,
    { role: "user", content: messageText }
  ];

  const response = await ai.responses.create({
    model: MODEL,
    instructions,
    input
  });

  const answer = (response.output_text || "").trim() ||
    "Yi haƙuri, ban samu amsar ba. Ka sake turo saƙonka.";
  const updated = [
    ...input,
    { role: "assistant", content: answer }
  ].slice(-MAX_TURNS * 2);

  chats.set(sender, updated);
  return answer;
}

async function sendWhatsAppText(to, text) {
  const url = `https://graph.facebook.com/${process.env.GRAPH_API_VERSION}/${process.env.PHONE_NUMBER_ID}/messages`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.WHATSAPP_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: { body: text }
    })
  });

  const result = await response.json();
  if (!response.ok) {
    console.error("WhatsApp send error:", result);
    throw new Error("WhatsApp API send failed");
  }
  return result;
}

// Meta webhook verification (paste this endpoint into Meta's webhook setup)
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// Incoming WhatsApp events
app.post("/webhook", async (req, res) => {
  // Respond quickly to Meta, then handle the event.
  res.sendStatus(200);

  try {
    const entries = req.body?.entry || [];
    for (const entry of entries) {
      for (const change of (entry.changes || [])) {
        const value = change.value || {};
        for (const msg of (value.messages || [])) {
          if (msg.type !== "text" || !msg.text?.body) continue;

          const sender = msg.from;
          const text = msg.text.body.trim();
          if (!sender || !text) continue;

          try {
            const answer = await generateReply(sender, text);
            await sendWhatsAppText(sender, answer);
          } catch (err) {
            console.error("Message processing error:", err);
            await sendWhatsAppText(
              sender,
              "Yi haƙuri, na samu matsala na ɗan lokaci. Ka sake gwadawa nan gaba. 🙏"
            ).catch(() => {});
          }
        }
      }
    }
  } catch (err) {
    console.error("Webhook error:", err);
  }
});

app.get("/", (_req, res) => {
  res.send(`${BOT_NAME} is running. Webhook endpoint: /webhook`);
});

app.listen(process.env.PORT || 3000, () => {
  console.log(`${BOT_NAME} server is running.`);
});