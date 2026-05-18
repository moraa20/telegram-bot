require("dotenv").config();
const TelegramBot = require("node-telegram-bot-api");
const axios = require("axios");

const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });

const GROQ_API_KEY = process.env.GROQ_API_KEY;

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const userText = msg.text;

  if (!userText || userText.startsWith("/start")) {
    bot.sendMessage(chatId, "Hi 👋 Ask me anything!");
    return;
  }

  try {
    bot.sendChatAction(chatId, "typing");

    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant.",
          },
          {
            role: "user",
            content: userText,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const reply = response.data.choices[0].message.content;

    bot.sendMessage(chatId, reply);
  } catch (error) {
    console.error(error.response?.data || error.message);
    bot.sendMessage(chatId, "Error: AI failed to respond.");
  }
});

console.log("Groq AI Telegram bot is running...");