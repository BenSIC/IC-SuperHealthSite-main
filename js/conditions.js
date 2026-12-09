//using other coding knowlage and help from the internet and Api docucumentation. I added a weather and time display to the page. The code fetches data from the Open-Meteo and TimeAPI.io APIs. I wanted to try and make a API map, But that seemed a little out of reach to me.


// constants for the local time and weather display elements
const timeDisplay = document.getElementById("local-time");
const weatherDisplay = document.getElementById("local-weather");
const timeStatus = document.getElementById("time-status");
const weatherStatus = document.getElementById("weather-status");

// constants for the weather and time API endpoints
const timezone = "America/Chicago";
const weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=39.7295&longitude=-90.2284&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FChicago";
const timeUrl = `https://timeapi.io/api/Time/current/zone?timeZone=${timezone}`;
const weatherDataPromise = fetch(weatherUrl).then((response) => {
    if (!response.ok) {
        throw new Error(`Weather service returned HTTP ${response.status}`);
    }

    return response.json();
});

//function for formanting the weather code into something readable for users
function formatWeatherCode(code) {
    if (code === 0) return "Clear sky";
    if ([1, 2, 3].includes(code)) return "Partly cloudy";
    if ([45, 48].includes(code)) return "Fog";
    if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
    if ([95, 96, 99].includes(code)) return "Thunderstorms";
    return "Conditions unavailable";
}
//datetime format for the local time display
async function loadLocalTime() {
    let dateTime;
    let usingWeatherFallback = false;

    //try for fetching the time from the time service, if it fails, use the weather service timestamp as a fallback
    try {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 5000);
        let response;
        try {
            response = await fetch(timeUrl, { signal: controller.signal });
        } finally {
            window.clearTimeout(timeout);
        }

        if (!response.ok) {
            throw new Error(`Time service returned HTTP ${response.status}`);
        }
        const data = await response.json();
        dateTime = data.dateTime;
    } catch (error) {
        console.warn("Time service unavailable; using the weather service timestamp:", error);
        const data = await weatherDataPromise;
        dateTime = data.current?.time;
        usingWeatherFallback = true;
    }


    //using match to extract data and time
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/.exec(dateTime ?? "");
    if (!match) {
        throw new Error("Time service returned an invalid date and time");
    }

    const [, year, month, day, hour, minute, second = "0"] = match;
    const apiTime = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
    const receivedAt = Date.now();
    timeDisplay.dateTime = dateTime;

    const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit"
    });

    const updateClock = () => {
        timeDisplay.textContent = formatter.format(new Date(apiTime + Date.now() - receivedAt));
    };

    updateClock();
    window.setInterval(updateClock, 1000);
    timeStatus.textContent = usingWeatherFallback
        ? `Local time in ${timezone.replace("_", " ")} (weather service time fallback).`
        : `Local time in ${timezone.replace("_", " ")}.`;
}
//checks if the current weather data is valid and updates the display accordingly
async function loadWeather() {
    const data = await weatherDataPromise;
    const current = data.current;
    if (!current
        || !Number.isFinite(current.temperature_2m)
        || !Number.isFinite(current.apparent_temperature)
        || !Number.isFinite(current.relative_humidity_2m)
        || !Number.isFinite(current.wind_speed_10m)
        || !Number.isFinite(current.weather_code)) {
        throw new Error("Weather service returned incomplete current conditions");
    }

    weatherDisplay.textContent = `${Math.round(current.temperature_2m)}°F · ${formatWeatherCode(current.weather_code)}`;
    weatherStatus.textContent = `Feels like ${Math.round(current.apparent_temperature)}°F · Humidity ${current.relative_humidity_2m}% · Wind ${Math.round(current.wind_speed_10m)} mph`;
    weatherDisplay.dateTime = current.time;
}

loadLocalTime().catch((error) => {
    console.error("Unable to load local time:", error);
    timeDisplay.textContent = "Unavailable";
    timeStatus.textContent = "Could not load local time. Please try again later.";
});

loadWeather().catch((error) => {
    console.error("Unable to load current weather:", error);
    weatherDisplay.textContent = "Unavailable";
    weatherStatus.textContent = "Could not load current weather. Please try again later.";
});
