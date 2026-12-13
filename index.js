const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 3000;
app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));
const supabase = process.env.SUPABASE_URL && process.env.SUPABASE_KEY ? supabaseClient.createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY) : null;

function route(fn) {
    return async (req, res) => {
        try {
            await fn(req, res);
        }
        catch (error) {
            console.error(error.message);
            res.status(502).json({
                message: 'Unable to complete request. Check server configuration and try again.'
            });
        }
    };
}

async function external(url) {
    const response = await fetch(url);
    if (!response.ok)
        throw new Error('External API failed');
    return response.json();
}

function coordinates(lat, lon) {
    return lat !== undefined && lon !== undefined && lat !== '' && lon !== '' && Number.isFinite(Number(lat)) && Number.isFinite(Number(lon)) && Math.abs(Number(lat)) <= 90 && Math.abs(Number(lon)) <= 180;
}

app.get('/api/search', route(async (req, res) => {
    const name = String(req.query.name || '').trim();
    if (name.length < 2 || name.length > 100)
        return res.status(400).json({
            message: 'Enter a city name (2–100 characters).'
        });
    const data = await external('https://geocoding-api.open-meteo.com/v1/search?' + new URLSearchParams({
        name, count: 10, language: 'en', format: 'json'
    }));
    res.json(data.results || []);
}));

app.get('/api/weather', route(async (req, res) => {
    const { latitude, longitude } = req.query;
    if (!coordinates(latitude, longitude))
        return res.status(400).json({
            message: 'Invalid coordinates.'
        });
    res.json(await external('https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({
        latitude, longitude, current: 'temperature_2m,weather_code,wind_speed_10m', daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code', temperature_unit: 'fahrenheit', wind_speed_unit: 'mph', timezone: 'auto', forecast_days: 7
    })));
}));

app.get('/api/destinations', route(async (req, res) => {
    if (!supabase)
        return res.status(503).json({
            message: 'Configure Supabase in .env.'
        });
    const { data, error } = await supabase.from('saved_destinations').select('*').order('date_saved', {
        ascending: false
    });
    if (error)
        throw error;
    res.json(data);
}));

app.post('/api/destinations', route(async (req, res) => {
    if (!supabase)
        return res.status(503).json({
            message: 'Configure Supabase in .env.'
        });
    const { city_name, latitude, longitude } = req.body || {};
    if (typeof city_name !== 'string' || !city_name.trim() || city_name.length > 200 || !coordinates(latitude, longitude))
        return res.status(400).json({
            message: 'Invalid destination.'
        });
    const { data, error } = await supabase.from('saved_destinations').insert([
        {
            city_name: city_name.trim(), latitude: Number(latitude), longitude: Number(longitude)
        }
    ]).select();
    if (error)
        throw error;
    res.status(201).json(data);
}));
if (require.main === module)
    app.listen(port, () => console.log(`App is available on port: ${port}`));

module.exports = app;