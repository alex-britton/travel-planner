async function api(url, options) {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok)
        throw new Error(data.message || 'Request failed');
    return data;
}

function destinationLink(name, latitude, longitude) {
    return '/destination.html?' + new URLSearchParams({
        name, latitude, longitude
    });
}

function cityCard(name, latitude, longitude) {
    const card = document.createElement('article');
    card.className = 'card';
    const heading = document.createElement('h3');
    heading.textContent = name;
    const link = document.createElement('a');
    link.href = destinationLink(name, latitude, longitude);
    link.textContent = 'View weather →';
    card.append(heading, link);
    return card;
}

async function loadSaved() {
    const container = document.getElementById('saved');
    const status = document.getElementById('savedStatus');
    container.replaceChildren();
    status.textContent = 'Loading destinations...';
    try {
        const cities = await api('/api/destinations');
        status.textContent = cities.length ? '' : 'No saved destinations yet.';
        cities.forEach(city => {
            const card = cityCard(city.city_name, city.latitude, city.longitude);
            container.append(card);
        });
    }
    catch (e) {
        status.textContent = e.message;
    }
}
