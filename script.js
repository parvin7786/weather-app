const API_KEY = "739340faf95eeaf7fc5135163434e1bc";

// Initialize UI on load
window.onload = () => {
    updateClock();
    setInterval(updateClock, 1000);
    displayHistory();
    loadPopularCities();
};

// 1. Clock and Greeting Logic
function updateClock() {
    const now = new Date();
    document.getElementById("liveClock").innerText = now.toLocaleTimeString();
    
    const hours = now.getHours();
    let greet = "Good Evening";
    if (hours < 12) greet = "Good Morning";
    else if (hours < 17) greet = "Good Afternoon";
    document.getElementById("greeting").innerText = greet + "!";
}

// 2. Locate Me Logic (GPS)
function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            try {
                const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
                const data = await res.json();
                updateUI(data);
                saveToHistory(data);
            } catch (err) { alert("Error fetching location data."); }
        }, () => alert("Location access denied. Please enter city manually."));
    }
}

// 3. Search Logic
async function getWeather() {
    const cityInput = document.getElementById("cityInput");
    const city = cityInput.value.trim();
    if (!city) return alert("Please enter a city name");

    try {
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
        const data = await res.json();
        if (data.cod === "404") return alert("City not found");
        
        updateUI(data);
        saveToHistory(data);
        cityInput.value = "";
    } catch (err) { console.error("Search failed:", err); }
}

function updateUI(data) {
    const resultCard = document.getElementById("weatherResult");
    const temp = Math.round(data.main.temp);
    
    resultCard.style.display = "block";
    document.getElementById("cityName").innerText = data.name;
    document.getElementById("mainTemp").innerText = `${temp}°C`;
    document.getElementById("mainDesc").innerText = data.weather[0].description;
    document.getElementById("mainIcon").innerText = getEmoji(data.weather[0].main);

    document.getElementById("windSpeed").innerText = `${data.wind.speed} km/h`;
    document.getElementById("humidity").innerText = `${data.main.humidity}%`;
    document.getElementById("feelsLike").innerText = `${Math.round(data.main.feels_like)}°C`;

    // Dynamic Background Theme
    document.body.className = "";
    const main = data.weather[0].main.toLowerCase();
    if (main.includes("rain")) document.body.classList.add("theme-rainy");
    else if (main.includes("cloud")) document.body.classList.add("theme-cloudy");
    else if (temp <= 10) document.body.classList.add("theme-cold");
    else if (temp >= 25) document.body.classList.add("theme-sunny");
}

// 4. History Management
function saveToHistory(data) {
    let history = JSON.parse(localStorage.getItem("weatherHistory")) || [];
    const item = { 
        name: data.name, 
        temp: Math.round(data.main.temp), 
        desc: data.weather[0].description, 
        main: data.weather[0].main 
    };
    
    // Filter out previous entry for same city
    history = history.filter(h => h.name.toLowerCase() !== data.name.toLowerCase());
    history.unshift(item);
    if (history.length > 5) history.pop();
    
    localStorage.setItem("weatherHistory", JSON.stringify(history));
    displayHistory();
}

function displayHistory() {
    const history = JSON.parse(localStorage.getItem("weatherHistory")) || [];
    const container = document.getElementById("searchHistory");
    container.innerHTML = "";

    history.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "weather-card";
        card.style.animationDelay = `${index * 0.1}s`; // Staggered delay
        card.style.cursor = "pointer";
        card.onclick = () => { document.getElementById("cityInput").value = item.name; getWeather(); };
        card.innerHTML = `
            <div class="icon">${getEmoji(item.main)}</div>
            <h3>${item.name}</h3>
            <h2>${item.temp}°C</h2>
            <p>${item.desc}</p>
        `;
        container.appendChild(card);
    });
}

function clearHistory() {
    localStorage.removeItem("weatherHistory");
    displayHistory();
}

// 5. Popular Cities Logic
function loadPopularCities() {
    const cities = ["New York", "London", "Tokyo", "Paris", "Dubai"];
    const container = document.getElementById("otherCities");
    container.innerHTML = "";
    
    cities.forEach(city => {
        fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`)
            .then(res => res.json())
            .then(data => {
                const card = document.createElement("div");
                card.className = "weather-card";
                card.innerHTML = `
                    <div class="icon">${getEmoji(data.weather[0].main)}</div>
                    <h3>${data.name}</h3>
                    <h2>${Math.round(data.main.temp)}°C</h2>
                    <p>${data.weather[0].description}</p>
                `;
                container.appendChild(card);
            });
    });
}

function getEmoji(type) {
    const t = type.toLowerCase();
    if (t.includes("clear")) return "☀️";
    if (t.includes("cloud")) return "☁️";
    if (t.includes("rain")) return "🌧️";
    if (t.includes("snow")) return "❄️";
    return "🌤️";
}

function scrollLeftBtn() { document.getElementById("otherCities").scrollLeft -= 250; }
function scrollRightBtn() { document.getElementById("otherCities").scrollLeft += 250; }