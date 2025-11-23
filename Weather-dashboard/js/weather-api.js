/**
 * Weather API Handler
 * Manages all API calls to OpenWeatherMap
 * Task 5: Capstone Project - Full-Stack Web Development
 */

class WeatherAPI {
    constructor() {
        // OpenWeatherMap API Configuration
        // IMPORTANT: Replace with your own API key from https://openweathermap.org/api
        this.apiKey = 'd51cbc2e34461222c27a1f0f30608eba'; // Add your API key here
        this.baseUrl = 'https://api.openweathermap.org/data/2.5';
        this.geoUrl = 'https://api.openweathermap.org/geo/1.0';
        
        // Demo mode for testing without API key
        this.demoMode = !this.apiKey;
        
        if (this.demoMode) {
            console.warn('⚠️ API Key not set - Using demo data. Get your free API key at: https://openweathermap.org/api');
        }
    }

    /**
     * Get current weather by city name
     * @param {string} city - City name
     * @param {string} units - metric or imperial
     * @returns {Promise<Object>} Weather data
     */
    async getCurrentWeather(city, units = 'metric') {
        if (this.demoMode) {
            return this.getDemoWeatherData(city, units);
        }

        try {
            const url = `${this.baseUrl}/weather?q=${encodeURIComponent(city)}&units=${units}&appid=${this.apiKey}`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`City not found: ${city}`);
            }
            
            const data = await response.json();
            return this.formatWeatherData(data, units);
        } catch (error) {
            console.error('Error fetching current weather:', error);
            throw error;
        }
    }

    /**
     * Get current weather by coordinates
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @param {string} units - metric or imperial
     * @returns {Promise<Object>} Weather data
     */
    async getCurrentWeatherByCoords(lat, lon, units = 'metric') {
        if (this.demoMode) {
            return this.getDemoWeatherData('Your Location', units, lat, lon);
        }

        try {
            const url = `${this.baseUrl}/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${this.apiKey}`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error('Unable to fetch weather for this location');
            }
            
            const data = await response.json();
            return this.formatWeatherData(data, units);
        } catch (error) {
            console.error('Error fetching weather by coordinates:', error);
            throw error;
        }
    }

    /**
     * Get 5-day forecast
     * @param {string} city - City name
     * @param {string} units - metric or imperial
     * @returns {Promise<Array>} Forecast data array
     */
    async getForecast(city, units = 'metric') {
        if (this.demoMode) {
            return this.getDemoForecastData(units);
        }

        try {
            const url = `${this.baseUrl}/forecast?q=${encodeURIComponent(city)}&units=${units}&appid=${this.apiKey}`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error('Unable to fetch forecast');
            }
            
            const data = await response.json();
            return this.formatForecastData(data, units);
        } catch (error) {
            console.error('Error fetching forecast:', error);
            throw error;
        }
    }

    /**
     * Get 5-day forecast by coordinates
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @param {string} units - metric or imperial
     * @returns {Promise<Array>} Forecast data array
     */
    async getForecastByCoords(lat, lon, units = 'metric') {
        if (this.demoMode) {
            return this.getDemoForecastData(units);
        }

        try {
            const url = `${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&units=${units}&appid=${this.apiKey}`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error('Unable to fetch forecast');
            }
            
            const data = await response.json();
            return this.formatForecastData(data, units);
        } catch (error) {
            console.error('Error fetching forecast by coordinates:', error);
            throw error;
        }
    }

    /**
     * Format weather data for consistent output
     * @param {Object} data - Raw API data
     * @param {string} units - Unit system
     * @returns {Object} Formatted weather data
     */
    formatWeatherData(data, units) {
        const tempUnit = units === 'metric' ? '°C' : '°F';
        const speedUnit = units === 'metric' ? 'km/h' : 'mph';

        return {
            city: data.name,
            country: data.sys.country,
            coordinates: {
                lat: data.coord.lat,
                lon: data.coord.lon
            },
            temperature: {
                current: Math.round(data.main.temp),
                feelsLike: Math.round(data.main.feels_like),
                min: Math.round(data.main.temp_min),
                max: Math.round(data.main.temp_max),
                unit: tempUnit
            },
            weather: {
                main: data.weather[0].main,
                description: data.weather[0].description,
                icon: data.weather[0].icon
            },
            wind: {
                speed: Math.round(data.wind.speed * (units === 'metric' ? 3.6 : 1)), // Convert m/s to km/h for metric
                degree: data.wind.deg,
                unit: speedUnit
            },
            humidity: data.main.humidity,
            pressure: data.main.pressure,
            visibility: Math.round(data.visibility / 1000), // Convert to km
            clouds: data.clouds.all,
            sunrise: data.sys.sunrise,
            sunset: data.sys.sunset,
            timezone: data.timezone,
            timestamp: data.dt
        };
    }

    /**
     * Format forecast data - get one forecast per day at noon
     * @param {Object} data - Raw forecast API data
     * @param {string} units - Unit system
     * @returns {Array} Formatted forecast array (5 days)
     */
    formatForecastData(data, units) {
        const tempUnit = units === 'metric' ? '°C' : '°F';
        const dailyForecasts = [];
        const processedDates = new Set();

        // Group forecasts by date and take the midday forecast
        data.list.forEach(item => {
            const date = new Date(item.dt * 1000);
            const dateStr = date.toDateString();
            const hour = date.getHours();

            // Take forecast around noon (12:00) for each day
            if (!processedDates.has(dateStr) && hour >= 11 && hour <= 13) {
                processedDates.add(dateStr);
                dailyForecasts.push({
                    date: item.dt,
                    dateStr: dateStr,
                    temperature: {
                        temp: Math.round(item.main.temp),
                        min: Math.round(item.main.temp_min),
                        max: Math.round(item.main.temp_max),
                        unit: tempUnit
                    },
                    weather: {
                        main: item.weather[0].main,
                        description: item.weather[0].description,
                        icon: item.weather[0].icon
                    },
                    wind: {
                        speed: Math.round(item.wind.speed * (units === 'metric' ? 3.6 : 1)),
                        unit: units === 'metric' ? 'km/h' : 'mph'
                    },
                    humidity: item.main.humidity,
                    clouds: item.clouds.all
                });
            }
        });

        return dailyForecasts.slice(0, 5); // Return max 5 days
    }

    /**
     * Get weather icon class based on weather condition
     * @param {string} iconCode - OpenWeatherMap icon code
     * @returns {string} Font Awesome icon class
     */
    getWeatherIcon(iconCode) {
        const iconMap = {
            '01d': 'fa-sun',
            '01n': 'fa-moon',
            '02d': 'fa-cloud-sun',
            '02n': 'fa-cloud-moon',
            '03d': 'fa-cloud',
            '03n': 'fa-cloud',
            '04d': 'fa-cloud',
            '04n': 'fa-cloud',
            '09d': 'fa-cloud-rain',
            '09n': 'fa-cloud-rain',
            '10d': 'fa-cloud-sun-rain',
            '10n': 'fa-cloud-moon-rain',
            '11d': 'fa-cloud-bolt',
            '11n': 'fa-cloud-bolt',
            '13d': 'fa-snowflake',
            '13n': 'fa-snowflake',
            '50d': 'fa-smog',
            '50n': 'fa-smog'
        };

        return iconMap[iconCode] || 'fa-cloud';
    }

    /**
     * Demo weather data for testing without API key
     */
    getDemoWeatherData(city, units, lat = 40.7128, lon = -74.0060) {
        const temp = units === 'metric' ? 22 : 72;
        const feelsLike = units === 'metric' ? 20 : 68;
        const tempMin = units === 'metric' ? 18 : 64;
        const tempMax = units === 'metric' ? 25 : 77;
        
        return Promise.resolve({
            city: city || 'New York',
            country: 'US',
            coordinates: { lat, lon },
            temperature: {
                current: temp,
                feelsLike: feelsLike,
                min: tempMin,
                max: tempMax,
                unit: units === 'metric' ? '°C' : '°F'
            },
            weather: {
                main: 'Clear',
                description: 'clear sky',
                icon: '01d'
            },
            wind: {
                speed: units === 'metric' ? 15 : 9,
                degree: 180,
                unit: units === 'metric' ? 'km/h' : 'mph'
            },
            humidity: 65,
            pressure: 1013,
            visibility: 10,
            clouds: 20,
            sunrise: Math.floor(Date.now() / 1000) - 21600, // 6 hours ago
            sunset: Math.floor(Date.now() / 1000) + 21600, // 6 hours from now
            timezone: -14400,
            timestamp: Math.floor(Date.now() / 1000)
        });
    }

    /**
     * Demo forecast data for testing without API key
     */
    getDemoForecastData(units) {
        const forecasts = [];
        const tempUnit = units === 'metric' ? '°C' : '°F';
        const baseTemp = units === 'metric' ? 22 : 72;
        const conditions = ['Clear', 'Clouds', 'Rain', 'Clouds', 'Clear'];
        const icons = ['01d', '03d', '10d', '04d', '02d'];

        for (let i = 1; i <= 5; i++) {
            const date = new Date();
            date.setDate(date.getDate() + i);
            
            forecasts.push({
                date: Math.floor(date.getTime() / 1000),
                dateStr: date.toDateString(),
                temperature: {
                    temp: baseTemp + (Math.random() * 6 - 3),
                    min: baseTemp - 5,
                    max: baseTemp + 5,
                    unit: tempUnit
                },
                weather: {
                    main: conditions[i - 1],
                    description: conditions[i - 1].toLowerCase(),
                    icon: icons[i - 1]
                },
                wind: {
                    speed: Math.round(10 + Math.random() * 10),
                    unit: units === 'metric' ? 'km/h' : 'mph'
                },
                humidity: Math.round(50 + Math.random() * 30),
                clouds: Math.round(Math.random() * 100)
            });
        }

        return Promise.resolve(forecasts);
    }
}