// Weather Visualization Module
// Handles visualizing weather data on the globe and map

// Toggle weather layer on the globe
function toggleWeatherLayer(active) {
    if (!globeEl) return;
    
    if (active) {
        // Show weather visualization on the globe
        const weatherPoints = generateWeatherPoints();
        
        // Add HTML elements to the globe
        globeEl
            .htmlElementsData(weatherPoints)
            .htmlElement(point => {
                const el = document.createElement('div');
                el.innerHTML = getWeatherIcon(point.type);
                el.className = `weather-icon ${point.type}`;
                el.title = `${point.location}: ${point.temperature}°C, ${point.description}`;
                return el;
            });
    } else {
        // Remove weather visualization
        globeEl.htmlElementsData([]);
    }
}

// Toggle weather layer on the map
function toggleMapWeatherLayer(active) {
    if (!window.map) return;
    
    // Clear existing weather markers
    if (window.weatherMarkers) {
        window.weatherMarkers.forEach(marker => marker.remove());
        window.weatherMarkers = [];
    }
    
    if (active) {
        // Add weather markers to the map
        const weatherPoints = generateWeatherPoints();
        window.weatherMarkers = [];
        
        weatherPoints.forEach(point => {
            const icon = L.divIcon({
                html: getWeatherIcon(point.type),
                className: `map-weather-icon ${point.type}`,
                iconSize: [24, 24]
            });
            
            const marker = L.marker([point.lat, point.lng], { icon })
                .bindTooltip(`${point.location}: ${point.temperature}°C, ${point.description}`)
                .addTo(window.map);
                
            window.weatherMarkers.push(marker);
        });
    }
}

// Generate weather points based on real-world data or random for demo
function generateWeatherPoints() {
    // Use data from earth-data.js if available
    if (earthData && earthData.weatherPoints && earthData.weatherPoints.length > 0) {
        return earthData.weatherPoints;
    }
    
    // Otherwise generate random weather points for demonstration
    const weatherTypes = ['sunny', 'cloudy', 'rainy', 'snowy'];
    const points = [];
    
    // Generate some random points across the globe
    for (let i = 0; i < 50; i++) {
        const lat = (Math.random() * 180) - 90;
        const lng = (Math.random() * 360) - 180;
        const weatherType = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
        const temperature = Math.floor(weatherType === 'snowy' ? Math.random() * 10 - 10 : 
                                       weatherType === 'rainy' ? Math.random() * 15 + 5 : 
                                       weatherType === 'cloudy' ? Math.random() * 20 + 10 : 
                                       Math.random() * 25 + 15);
        
        points.push({
            lat,
            lng,
            type: weatherType,
            temperature,
            location: `Location ${i+1}`,
            description: getWeatherDescription(weatherType)
        });
    }
    
    return points;
}

// Get a description for a weather type
function getWeatherDescription(type) {
    switch(type) {
        case 'sunny': return 'Clear sky';
        case 'cloudy': return 'Partly cloudy';
        case 'rainy': return 'Light rain';
        case 'snowy': return 'Snow';
        default: return 'Unknown weather';
    }
}

// Update weather data (could be called periodically for real-time updates)
function updateWeatherData() {
    // If weather layer is active, refresh the data
    if (window.appState.activeGlobeLayers.weather) {
        toggleWeatherLayer(false);
        toggleWeatherLayer(true);
    }
    
    // Also update map weather if needed
    if (window.appState.activeMapLayers.weather) {
        toggleMapWeatherLayer(false);
        toggleMapWeatherLayer(true);
    }
}
