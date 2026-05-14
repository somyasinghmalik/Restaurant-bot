const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();

app.use(express.json());

const TOKEN = process.env.TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;

async function sendMessage(to, text) {

    await axios.post(
        `https://graph.facebook.com/v23.0/${PHONE_NUMBER_ID}/messages`,
        {
            messaging_product: "whatsapp",
            to,
            text: { body: text }
        },
        {
            headers: {
                Authorization: `Bearer ${TOKEN}`,
                "Content-Type": "application/json"
            }
        }
    );
}

app.get("/", (req, res) => {
    res.send("WhatsApp bot running");
});
console.log("NEW VERSION DEPLOYED");

app.get("/webhook", (req, res) => {

    const VERIFY_TOKEN = "hello123";

    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode && token === VERIFY_TOKEN) {
        return res.status(200).send(challenge);
    }

    res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {

    const message =
        req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    if (message) {

        const from = message.from;
        const text = message.text?.body?.toLowerCase();

        console.log(text);

        if (text === "hi") {

            await sendMessage(
                from,
                "Welcome 🍕\nDelivery or Takeaway?"
            );
        }

        else if (text === "delivery") {

            await sendMessage(
                from,
                "Please enter your address"
            );
        }

        else if (text === "takeaway") {

            await sendMessage(
                from,
                "Open menu:\nhttps://yourmenu.vercel.app"
            );
        }

        else {

            await sendMessage(
                from,
                "Thanks!\nOpen menu:\nhttps://yourmenu.vercel.app"
            );
        }
    }

    res.sendStatus(200);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Server running");
});