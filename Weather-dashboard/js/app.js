/**
 * Main Application Controller
 * Coordinates weather data fetching and UI updates
 * Task 5: Capstone Project - Full-Stack Web Development
 */

class WeatherApp {
    constructor() {
        // Initialize API and UI controllers
        this.weatherAPI = new WeatherAPI();
        this.uiController = new UIController();
        
        // Application state
        this.currentCity = '';
        this.currentUnit = 'metric';
        this.savedLocations = this.loadSavedLocations();
        
        // Initialize the application
        this.init();
    }

    /**
     * Initialize application
     */
    async init() {
        this.setupEventListeners();
        this.uiController.updateSavedLocations(this.savedLocations);
        
        // Try to get user's location on load
        await this.getUserLocation();
        
        // Hide loading spinner after initialization
        setTimeout(() => {
            this.uiController.hideLoading();
        }, 800);
    }

    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Search button
        const searchBtn = document.getElementById('searchBtn');
        searchBtn?.addEventListener('click', () => this.handleSearch());

        // Search input - Enter key
        const searchInput = document.getElementById('citySearch');
        searchInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });

        // Search input - Live suggestions (optional - commented out for performance)
        // searchInput?.addEventListener('input', (e) => this.handleSearchInput(e));

        // Location button
        const locationBtn = document.getElementById('locationBtn');
        locationBtn?.addEventListener('click', () => this.getUserLocation());

        // Unit toggle buttons
        const celsiusBtn = document.getElementById('celsiusBtn');
        const fahrenheitBtn = document.getElementById('fahrenheitBtn');
        
        celsiusBtn?.addEventListener('click', () => this.changeUnit('metric'));
        fahrenheitBtn?.addEventListener('click', () => this.changeUnit('imperial'));

        // Saved locations click handler
        const savedLocationsEl = document.getElementById('savedLocations');
        savedLocationsEl?.addEventListener('click', (e) => {
            const locationCard = e.target.closest('.location-card');
            const removeBtn = e.target.closest('.remove-location');
            
            if (removeBtn) {
                e.stopPropagation();
                const city = removeBtn.dataset.city;
                this.removeSavedLocation(city);
            } else if (locationCard) {
                const city = locationCard.dataset.city;
                this.loadWeather(city);
            }
        });

        // Clear all locations button
        const clearAllBtn = document.getElementById('clearAllBtn');
        clearAllBtn?.addEventListener('click', () => this.clearAllLocations());

        // Lazy loading for images (if we add background images)
        this.setupLazyLoading();
    }

    /**
     * Handle search submission
     */
    async handleSearch() {
        const searchInput = document.getElementById('citySearch');
        const city = searchInput?.value.trim();

        if (!city) {
            this.uiController.showAlert('Please enter a city name', 'warning');
            return;
        }

        await this.loadWeather(city);
        searchInput.value = '';
    }

    /**
     * Load weather data for a city
     * @param {string} city - City name
     */
    async loadWeather(city) {
        try {
            this.uiController.showLoading();
            this.currentCity = city;

            // Fetch current weather and forecast in parallel
            const [weatherData, forecastData] = await Promise.all([
                this.weatherAPI.getCurrentWeather(city, this.currentUnit),
                this.weatherAPI.getForecast(city, this.currentUnit)
            ]);

            // Update UI
            this.uiController.updateCurrentWeather(weatherData);
            this.uiController.updateForecast(forecastData);

            // Save location
            this.saveLocation(weatherData);

            this.uiController.showAlert(`Weather loaded for ${city}`, 'success');

            // Smooth scroll to current weather
            document.getElementById('currentWeather')?.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });

        } catch (error) {
            console.error('Error loading weather:', error);
            this.uiController.showAlert(
                `Unable to find weather for "${city}". Please check the city name.`,
                'error'
            );
        } finally {
            this.uiController.hideLoading();
        }
    }

    /**
     * Get user's current location using Geolocation API
     */
    async getUserLocation() {
        if (!navigator.geolocation) {
            this.uiController.showAlert('Geolocation is not supported by your browser', 'error');
            return;
        }

        this.uiController.showLoading();

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                
                try {
                    const [weatherData, forecastData] = await Promise.all([
                        this.weatherAPI.getCurrentWeatherByCoords(latitude, longitude, this.currentUnit),
                        this.weatherAPI.getForecastByCoords(latitude, longitude, this.currentUnit)
                    ]);

                    this.currentCity = weatherData.city;
                    this.uiController.updateCurrentWeather(weatherData);
                    this.uiController.updateForecast(forecastData);
                    this.saveLocation(weatherData);

                    this.uiController.showAlert('Location detected successfully!', 'success');
                    
                    document.getElementById('currentWeather')?.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'start' 
                    });

                } catch (error) {
                    console.error('Error fetching weather by location:', error);
                    this.uiController.showAlert('Unable to fetch weather for your location', 'error');
                } finally {
                    this.uiController.hideLoading();
                }
            },
            (error) => {
                this.uiController.hideLoading();
                let errorMessage = 'Unable to retrieve your location';
                
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Location permission denied. Please enable location access.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Location information unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'Location request timed out.';
                        break;
                }
                
                this.uiController.showAlert(errorMessage, 'error');
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    }

    /**
     * Change temperature unit
     * @param {string} unit - 'metric' or 'imperial'
     */
    async changeUnit(unit) {
        if (unit === this.currentUnit) return;

        this.currentUnit = unit;
        this.uiController.toggleUnitDisplay(unit);

        // Reload weather if a city is selected
        if (this.currentCity) {
            await this.loadWeather(this.currentCity);
        }

        // Update saved locations
        this.savedLocations = this.savedLocations.map(loc => ({
            ...loc,
            unit: unit === 'metric' ? '°C' : '°F'
        }));
        this.saveSavedLocations();
        this.uiController.updateSavedLocations(this.savedLocations);
    }

    /**
     * Save location to saved locations
     * @param {Object} weatherData - Weather data object
     */
    saveLocation(weatherData) {
        const location = {
            city: weatherData.city,
            country: weatherData.country,
            temp: weatherData.temperature.current,
            unit: weatherData.temperature.unit,
            description: weatherData.weather.description,
            icon: weatherData.weather.icon,
            timestamp: Date.now()
        };

        // Remove if already exists
        this.savedLocations = this.savedLocations.filter(
            loc => loc.city.toLowerCase() !== location.city.toLowerCase()
        );

        // Add to beginning
        this.savedLocations.unshift(location);

        // Keep only last 6 locations
        if (this.savedLocations.length > 6) {
            this.savedLocations = this.savedLocations.slice(0, 6);
        }

        this.saveSavedLocations();
        this.uiController.updateSavedLocations(this.savedLocations);
    }

    /**
     * Remove saved location
     * @param {string} city - City name to remove
     */
    removeSavedLocation(city) {
        this.savedLocations = this.savedLocations.filter(
            loc => loc.city.toLowerCase() !== city.toLowerCase()
        );
        this.saveSavedLocations();
        this.uiController.updateSavedLocations(this.savedLocations);
        this.uiController.showAlert(`${city} removed from saved locations`, 'success');
    }

    /**
     * Clear all saved locations
     */
    clearAllLocations() {
        if (this.savedLocations.length === 0) {
            this.uiController.showAlert('No saved locations to clear', 'warning');
            return;
        }

        if (confirm('Are you sure you want to clear all saved locations?')) {
            this.savedLocations = [];
            this.saveSavedLocations();
            this.uiController.updateSavedLocations(this.savedLocations);
            this.uiController.showAlert('All saved locations cleared', 'success');
        }
    }

    /**
     * Load saved locations from localStorage
     * @returns {Array} Array of saved locations
     */
    loadSavedLocations() {
        try {
            const saved = localStorage.getItem('weatherAppLocations');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading saved locations:', error);
            return [];
        }
    }

    /**
     * Save locations to localStorage
     */
    saveSavedLocations() {
        try {
            localStorage.setItem('weatherAppLocations', JSON.stringify(this.savedLocations));
        } catch (error) {
            console.error('Error saving locations:', error);
        }
    }

    /**
     * Setup lazy loading for images
     * Improves performance by loading images only when needed
     */
    setupLazyLoading() {
        // Lazy loading observer for images
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        observer.unobserve(img);
                    }
                }
            });
        }, {
            rootMargin: '50px'
        });

        // Observe all images with 'lazy' class
        document.querySelectorAll('img.lazy').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.weatherApp = new WeatherApp();
});

// Performance optimization: Reduce HTTP requests
// All critical CSS and JS are combined in minimal files

// Service Worker registration for offline capability (optional advanced feature)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable service worker
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registered'))
        //     .catch(err => console.log('Service Worker registration failed'));
    });
}