const express = require('express');
const cors = require('cors');
const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// Configure Telegram Bot
const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;
const bot = new TelegramBot(token, { polling: false });

app.post('/send-location', async (req, res) => {
    const { latitude, longitude } = req.body;
    let locationName = 'Unknown Location';

    try {
        // Reverse Geocoding with OpenStreetMap (Nominatim)
        const response = await axios.get(`https://nominatim.openstreetmap.org/reverse`, {
            params: {
                lat: latitude,
                lon: longitude,
                format: 'json',
                addressdetails: 1
            },
            headers: {
                'User-Agent': 'LocationAlertApp/1.0' // Required by Nominatim
            }
        });

        if (response.data && response.data.display_name) {
            locationName = response.data.display_name;
        }
    } catch (error) {
        console.error('Error fetching address:', error.message);
    }

    // Create a Google Maps link
    const mapLink = `https://www.google.com/maps?q=${latitude},${longitude}`;

    const message = `🚨 *Location Alert Triggered*\n\nUser tapped the button!\n\n📍 **Address:** ${locationName}\n\n🗺️ [View on Map](${mapLink})`;

    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' })
        .then(() => {
            console.log('Telegram message sent successfully');
            res.status(200).send('Location sent successfully');
        })
        .catch((error) => {
            console.error('Error sending Telegram message:', error);
            res.status(500).send('Error sending alert');
        });
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});