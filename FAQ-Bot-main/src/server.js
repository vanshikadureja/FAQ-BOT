const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const cors = require("cors");
const OpenAI = require("openai");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, "../public")));

const client = new OpenAI({
    apiKey: process.env.AZURE_OPENAI_KEY,
    baseURL: process.env.AZURE_OPENAI_ENDPOINT
});

app.post("/api/chat", async (req, res) => {
    const { message, systemPrompt } = req.body;

    try {
        const response = await client.responses.create({
            model: process.env.AZURE_OPENAI_DEPLOYMENT,
            input: [
                {
                    role: "system",
                    content: systemPrompt || "You are a helpful FAQ assistant."
                },
                {
                    role: "user",
                    content: message
                }
            ]
        });

        res.json({
            reply: response.output_text
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`FAQBot running at http://localhost:${PORT}`);
});