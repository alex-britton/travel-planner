document.getElementById('searchForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const status = document.getElementById('searchStatus');
    const results = document.getElementById('results');
    results.replaceChildren();
    status.textContent = 'Searching...';
    try {
        const cities = await api('/api/search?' + new URLSearchParams({
            name: document.getElementById('city').value.trim()
        }));
        status.textContent = cities.length ? 'Choose a destination:' : 'No cities found.';
        cities.forEach(city => results.append(cityCard([city.name, city.admin1, city.country].filter(Boolean).join(', '), city.latitude, city.longitude)));
    }
    catch (e) {
        status.textContent = e.message;
    }
});

loadSaved();
