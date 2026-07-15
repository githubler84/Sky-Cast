const apiKey = 'ed0f9e7eea534d2d951221742261507';
let timeInterval = null;
let currentTimezone = null;
let is24HourFormat = localStorage.getItem('skycast_24hr') === 'true';

document.getElementById('time-format-toggle').checked = is24HourFormat;

document.getElementById('settings-toggle').addEventListener('click', () => {
    document.getElementById('settings-panel').classList.toggle('active');
});

document.getElementById('time-format-toggle').addEventListener('change', (e) => {
    is24HourFormat = e.target.checked;
    localStorage.setItem('skycast_24hr', is24HourFormat);
    if (currentTimezone) {
        updateClock(currentTimezone);
    }
});

function initApp() {
    const savedLocation = localStorage.getItem('skycast_location');
    if (savedLocation) {
        fetchWeather(savedLocation);
    } else if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const query = position.coords.latitude + ',' + position.coords.longitude;
                localStorage.setItem('skycast_location', query);
                fetchWeather(query);
            },
            () => {
                fetchWeather('auto:ip');
            }
        );
    } else {
        fetchWeather('auto:ip');
    }
}

function fetchWeather(locationQuery) {
    const url = 'https://api.weatherapi.com/v1/current.json?key=' + apiKey + '&q=' + locationQuery;

    fetch(url)
        .then(response => {
            if (!response.ok) throw new Error('Network error');
            return response.json();
        })
        .then(data => {
            updateUI(data);
        })
        .catch(error => {
            document.getElementById('loader').innerText = 'Atmospheric connection lost.';
        });
}

function setBackgroundEffect(conditionText, isDay) {
    const bgCanvas = document.getElementById('bg-canvas');
    bgCanvas.className = 'bg-layer';
    bgCanvas.innerHTML = ''; 

    const text = conditionText.toLowerCase();

    if (isDay === 0) {
        bgCanvas.classList.add('bg-night');
    } else if (text.includes('thunder') || text.includes('lightning')) {
        bgCanvas.classList.add('bg-thunder');
    } else if (text.includes('rain') || text.includes('drizzle') || text.includes('shower')) {
        bgCanvas.classList.add('bg-rainy');
        createRain();
    } else if (text.includes('sunny') || text.includes('clear')) {
        bgCanvas.classList.add('bg-sunny');
    } else {
        bgCanvas.classList.add('bg-default');
    }
}

function createRain() {
    const bgCanvas = document.getElementById('bg-canvas');
    for (let i = 0; i < 50; i++) {
        const drop = document.createElement('div');
        drop.classList.add('rain-drop');
        drop.style.left = Math.random() * 100 + 'vw';
        drop.style.animationDuration = Math.random() * 1 + 0.5 + 's';
        drop.style.animationDelay = Math.random() * 2 + 's';
        bgCanvas.appendChild(drop);
    }
}

function updateUI(data) {
    document.getElementById('loader').classList.add('hidden');
    document.getElementById('weather-card').classList.remove('hidden');

    document.getElementById('city-name').innerText = data.location.name;
    document.getElementById('temperature').innerText = Math.round(data.current.temp_c) + '°C';
    document.getElementById('weather-condition').innerText = data.current.condition.text;
    document.getElementById('weather-icon').src = 'https:' + data.current.condition.icon;
    document.getElementById('humidity').innerText = data.current.humidity + '%';
    document.getElementById('wind').innerText = data.current.wind_kph + ' km/h';
    document.getElementById('feels-like').innerText = Math.round(data.current.feelslike_c) + '°C';

    setBackgroundEffect(data.current.condition.text, data.current.is_day);

    currentTimezone = data.location.tz_id;
    if (timeInterval) clearInterval(timeInterval);
    
    updateClock(currentTimezone);
    timeInterval = setInterval(() => updateClock(currentTimezone), 1000);
}

function updateClock(timezone) {
    const now = new Date();
    
    const timeString = now.toLocaleTimeString('en-US', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: !is24HourFormat
    });
    
    const dateString = now.toLocaleDateString('en-US', {
        timeZone: timezone,
        weekday: 'long',
        month: 'short',
        day: 'numeric'
    });

    document.getElementById('clock').innerText = timeString;
    document.getElementById('date').innerText = dateString;
}

initApp();