const params = new URLSearchParams(location.search);
const name = params.get('name');
const latitude = params.get('latitude');
const longitude = params.get('longitude');
const status = document.getElementById('weatherStatus');
const save = document.getElementById('save');

function condition(code) {
    if (code === 0)
        return '☀️ Clear';
    if (code <= 3)
        return '⛅ Cloudy';
    if (code <= 48)
        return '🌫️ Fog';
    if (code <= 67)
        return '🌧️ Rain';
    if (code <= 77)
        return '❄️ Snow';
    if (code <= 82)
        return '🌧️ Showers';
    if (code <= 86)
        return '❄️ Snow showers';
    return '⛈️ Thunderstorms';
}

async function loadWeather() {
    if (!name || latitude === null || longitude === null) {
        status.textContent = 'Choose a city from Home first.';
        return;
    }
    document.getElementById('cityName').textContent = name;
    status.textContent = 'Loading weather...';
    try {
        const data = await api('/api/weather?' + new URLSearchParams({
            latitude, longitude
        }));
        const current = document.getElementById('current');
        const temp = document.createElement('div');
        temp.className = 'temperature';
        temp.textContent = data.current.temperature_2m + '°F';
        const details = document.createElement('p');
        details.textContent = condition(data.current.weather_code) + ' · Wind ' + data.current.wind_speed_10m + ' mph';
        current.append(temp, details);
        const daily = data.daily;
        daily.time.forEach((day, i) => {
            const card = document.createElement('article');
            card.className = 'card';
            const h = document.createElement('h3');
            h.textContent = new Date(day + 'T12:00:00').toLocaleDateString('en-US', {
                weekday: 'short', month: 'short', day: 'numeric'
            });
            const p = document.createElement('p');
            p.textContent = condition(daily.weather_code[i]);
            const t = document.createElement('p');
            t.textContent = daily.temperature_2m_max[i] + '° / ' + daily.temperature_2m_min[i] + '°F';
            const rain = document.createElement('p');
            rain.textContent = 'Rain: ' + daily.precipitation_probability_max[i] + '%';
            card.append(h, p, t, rain);
            document.getElementById('forecast').append(card);
        });
        status.textContent = '';
        save.disabled = false;
        try {
            new Chart(document.getElementById('weatherChart'), {
                type: 'line', data: {
                    labels: daily.time, datasets: [
                        {
                            label: 'High °F', data: daily.temperature_2m_max, borderColor: '#d97706'
                        }, {
                            label: 'Low °F', data: daily.temperature_2m_min, borderColor: '#2563eb'
                        }
                    ]
                }, options: {
                    responsive: true, maintainAspectRatio: false
                }
            });
        }
        catch (e) {
            status.textContent = 'Chart unavailable.';
        }
        try {
            const map = L.map('map').setView([Number(latitude), Number(longitude)], 10);
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors', maxZoom: 19
            }).addTo(map);
            L.marker([Number(latitude), Number(longitude)]).addTo(map);
        }
        catch (e) {
            status.textContent += ' Map unavailable.';
        }
    }
    catch (e) {
        status.textContent = e.message;
    }
}

save.onclick = async () => {
    save.disabled = true;
    const message = document.getElementById('saveStatus');
    try {
        await api('/api/destinations', {
            method: 'POST', headers: {
                'Content-Type': 'application/json'
            }, body: JSON.stringify({
                city_name: name, latitude: Number(latitude), longitude: Number(longitude)
            })
        });
        message.textContent = 'Destination saved!';
    }
    catch (e) {
        message.textContent = e.message;
        save.disabled = false;
    }
};

loadWeather();