/**
 * UI Controller
 * Updates all UI elements on the Weather Dashboard
 */

class UIController {
    constructor() {
        this.loadingSpinner = document.getElementById("loadingSpinner");
        this.alertContainer = document.getElementById("alertContainer");

        // Current weather elements
        this.cityName = document.getElementById("cityName");
        this.dateTime = document.getElementById("dateTime");
        this.coordinates = document.getElementById("coordinates");
        this.temperature = document.getElementById("temperature");
        this.feelsLike = document.getElementById("feelsLike");
        this.tempHigh = document.getElementById("tempHigh");
        this.tempLow = document.getElementById("tempLow");
        this.description = document.getElementById("description");
        this.weatherIcon = document.getElementById("weatherIcon");

        // Weather details
        this.windSpeed = document.getElementById("windSpeed");
        this.humidity = document.getElementById("humidity");
        this.pressure = document.getElementById("pressure");
        this.visibility = document.getElementById("visibility");
        this.sunrise = document.getElementById("sunrise");
        this.sunset = document.getElementById("sunset");

        // Forecast container
        this.forecastContainer = document.getElementById("forecastContainer");

        // Saved locations
        this.savedLocationsContainer = document.getElementById("savedLocations");
        this.noLocationsText = document.getElementById("noLocations");
    }

    /** Loading Spinner */
    showLoading() {
        this.loadingSpinner.classList.remove("hidden");
    }

    hideLoading() {
        this.loadingSpinner.classList.add("hidden");
    }

    /** Alerts */
    showAlert(message, type = "success") {
        const alert = document.createElement("div");
        alert.className = `alert ${type}`;
        alert.innerHTML = `
            <i class="fas fa-info-circle"></i>
            <div class="alert-message">${message}</div>
            <button class="alert-close">&times;</button>
        `;

        this.alertContainer.appendChild(alert);

        // Remove after close
        alert.querySelector(".alert-close").addEventListener("click", () => {
            alert.remove();
        });

        // Auto remove
        setTimeout(() => alert.remove(), 4000);
    }

    /** Update Current Weather UI */
    updateCurrentWeather(data) {
        this.cityName.textContent = `${data.city}, ${data.country}`;
        this.dateTime.textContent = new Date(data.timestamp * 1000).toLocaleString();
        this.coordinates.textContent = `Lat: ${data.coordinates.lat}, Lon: ${data.coordinates.lon}`;

        this.temperature.textContent = `${data.temperature.current}${data.temperature.unit}`;
        this.feelsLike.textContent = `${data.temperature.feelsLike}${data.temperature.unit}`;
        this.tempHigh.textContent = `${data.temperature.max}${data.temperature.unit}`;
        this.tempLow.textContent = `${data.temperature.min}${data.temperature.unit}`;
        this.description.textContent = data.weather.description;

        // Weather icon using FontAwesome mapping
        const api = new WeatherAPI();
        this.weatherIcon.className = `fa-solid ${api.getWeatherIcon(data.weather.icon)}`;

        this.windSpeed.textContent = `${data.wind.speed} ${data.wind.unit}`;
        this.humidity.textContent = `${data.humidity}%`;
        this.pressure.textContent = `${data.pressure} hPa`;
        this.visibility.textContent = `${data.visibility} km`;

        this.sunrise.textContent = new Date(data.sunrise * 1000).toLocaleTimeString();
        this.sunset.textContent = new Date(data.sunset * 1000).toLocaleTimeString();
    }

    /** Update 5-Day Forecast */
    updateForecast(forecast) {
        this.forecastContainer.innerHTML = "";

        forecast.forEach(day => {
            const card = document.createElement("div");
            card.className = "forecast-card";

            const api = new WeatherAPI();
            const iconClass = api.getWeatherIcon(day.weather.icon);

            card.innerHTML = `
                <div class="day">${new Date(day.date * 1000).toLocaleDateString("en-US", { weekday: "short" })}</div>
                <div class="date">${day.dateStr}</div>
                <i class="fa-solid ${iconClass}"></i>
                <div class="temp">${day.temperature.temp}${day.temperature.unit}</div>
                <div class="description">${day.weather.description}</div>
                <div class="details">
                    <span>H: ${day.temperature.max}</span>
                    <span>L: ${day.temperature.min}</span>
                </div>
            `;

            this.forecastContainer.appendChild(card);
        });
    }

    /** Update Saved Locations */
    updateSavedLocations(locations) {
        this.savedLocationsContainer.innerHTML = "";

        if (locations.length === 0) {
            this.noLocationsText.style.display = "block";
            return;
        }

        this.noLocationsText.style.display = "none";

        locations.forEach(loc => {
            const card = document.createElement("div");
            card.className = "location-card";
            card.dataset.city = loc.city;

            const api = new WeatherAPI();
            const iconClass = api.getWeatherIcon(loc.icon);

            card.innerHTML = `
                <button class="remove-location" data-city="${loc.city}">&times;</button>
                <div class="city">${loc.city}, ${loc.country}</div>
                <div class="weather-info">
                    <div class="temp">${loc.temp}${loc.unit}</div>
                    <div class="icon">
                        <i class="fa-solid ${iconClass}"></i>
                    </div>
                </div>
                <div class="desc">${loc.description}</div>
            `;

            this.savedLocationsContainer.appendChild(card);
        });
    }

    /** Toggle Unit UI */
    toggleUnitDisplay(unit) {
        document.getElementById("celsiusBtn").classList.toggle("active", unit === "metric");
        document.getElementById("fahrenheitBtn").classList.toggle("active", unit === "imperial");
    }
}
