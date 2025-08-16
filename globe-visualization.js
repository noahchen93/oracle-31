// Globe Visualization Module - Uses globe.gl library to create an interactive 3D globe

let globeEl; // Reference to globe instance
let countries; // Countries GeoJSON data
let currentCountryData; // Currently selected country

function initGlobe() {
    // Create new Globe instance
    globeEl = Globe()
        .globeImageUrl('https://unpkg.com/three-globe@2.24.13/example/img/earth-blue-marble.jpg')
        .bumpImageUrl('https://unpkg.com/three-globe@2.24.13/example/img/earth-topology.png')
        .backgroundImageUrl('https://unpkg.com/three-globe@2.24.13/example/img/night-sky.png')
        .showGraticules(true)
        .showAtmosphere(true)
        .atmosphereColor('rgba(29, 147, 161, 0.7)')
        .atmosphereAltitude(0.1)
        .polygonsData([])
        .polygonCapColor(() => 'rgba(200, 200, 200, 0.0)')
        .polygonSideColor(() => 'rgba(150, 150, 150, 0.2)')
        .polygonStrokeColor(() => '#111')
        .polygonAltitude(0.01)
        .onPolygonClick(handleCountryClick)
        .polygonsTransitionDuration(300)
        (document.getElementById('globe-container'));

    // Adjust initial camera position
    globeEl.pointOfView({ altitude: 2.5 });

    // Fetch Countries GeoJSON
    fetch('https://unpkg.com/world-atlas@2/countries-110m.json')
        .then(res => res.json())
        .then(worldData => {
            countries = topojson.feature(worldData, worldData.objects.countries).features;
            globeEl.polygonsData(countries);
        });

    // Make globe responsive
    window.addEventListener('resize', () => {
        globeEl.width([window.innerWidth]);
        globeEl.height([window.innerHeight]);
    });
}

// Handle country click on the globe
function handleCountryClick(polygon) {
    // Highlight the selected country
    countries.forEach(country => {
        if (country === polygon) {
            country.__selected = true;
        } else {
            country.__selected = false;
        }
    });

    // Update material colors
    globeEl
        .polygonCapColor(country => country.__selected ? 'rgba(22, 184, 191, 0.3)' : 'rgba(200, 200, 200, 0.0)')
        .polygonSideColor(country => country.__selected ? 'rgba(22, 184, 191, 0.5)' : 'rgba(150, 150, 150, 0.2)');

    // Center view on the selected country
    // Get centroid coordinates for the country
    const centroid = getCountryCentroid(polygon);
    const countryLat = centroid.lat;
    const countryLng = centroid.lng;
    
    globeEl.pointOfView({
        lat: countryLat,
        lng: countryLng,
        altitude: 1.5
    }, 1000);

    // Fetch and display country info
    // Try different possible property names for country name
    const countryName = polygon.properties.name || 
                       polygon.properties.NAME || 
                       polygon.properties.country || 
                       polygon.properties.COUNTRY || 
                       'Unknown Country';
    
    console.log('Clicked country:', countryName, polygon.properties);
    fetchCountryInfo(countryName);
    
    // Update app state
    window.appState.selectedCountry = countryName;
}

// Zoom globe in/out
function zoomGlobe(direction) {
    const currentPOV = globeEl.pointOfView();
    const newAltitude = currentPOV.altitude + (direction * -0.5);
    
    // Clamp altitude between 0.5 and 4
    const clampedAltitude = Math.max(0.5, Math.min(4, newAltitude));
    
    globeEl.pointOfView({
        ...currentPOV,
        altitude: clampedAltitude
    }, 300);
}

// Reset globe view
function resetGlobeView() {
    globeEl.pointOfView({
        lat: 0,
        lng: 0,
        altitude: 2.5
    }, 1000);
    
    // Clear selected country
    countries.forEach(country => {
        country.__selected = false;
    });
    
    // Reset polygon colors
    globeEl
        .polygonCapColor(() => 'rgba(200, 200, 200, 0.0)')
        .polygonSideColor(() => 'rgba(150, 150, 150, 0.2)');
    
    // Hide country info
    const countryInfoCard = document.getElementById('country-info-card');
    countryInfoCard.style.opacity = 0;
    countryInfoCard.style.transform = 'translateY(100%)';
    
    // Update app state
    window.appState.selectedCountry = null;
}

// Weather layer visualization
function toggleWeatherLayer(active) {
    if (active) {
        // Add weather visualization
        const weatherPoints = (typeof earthData !== 'undefined' && earthData.weatherPoints) || [];
        globeEl
            .htmlElementsData(weatherPoints)
            .htmlElement(point => {
                const el = document.createElement('div');
                el.innerHTML = getWeatherIcon(point.type);
                el.style.color = getWeatherColor(point.type);
                el.className = 'weather-icon';
                el.title = `${point.location}: ${point.temperature}°C, ${point.description}`;
                return el;
            });
    } else {
        // Remove weather visualization
        globeEl.htmlElementsData([]);
    }
}

// Population layer visualization
function togglePopulationLayer(active) {
    if (active) {
        // Add population visualization (height-based)
        if (typeof earthData !== 'undefined' && earthData.countryData) {
            globeEl.polygonAltitude(country => {
                const countryData = earthData.countryData.find(c => c.name === country.properties.name);
                return countryData ? (parseInt(countryData.population.replace(/,/g, '')) / 1000000000) * 0.8 : 0.01;
            });
        }
    } else {
        // Reset polygon heights
        globeEl.polygonAltitude(0.01);
    }
}

// Cultural layer visualization
function toggleCultureLayer(active) {
    if (active) {
        // Add cultural points
        const culturalPoints = (typeof earthData !== 'undefined' && earthData.culturalPoints) || [];
        const pointsData = culturalPoints.map(point => ({
            lat: point.lat,
            lng: point.lng,
            size: point.significance * 3,
            color: getCultureColor(point.type)
        }));
        
        globeEl
            .pointsData(pointsData)
            .pointColor('color')
            .pointAltitude(0.01)
            .pointRadius('size')
            .pointsMerge(true)
            .pointsTransitionDuration(1000);
    } else {
        // Remove cultural points
        globeEl.pointsData([]);
    }
}

// Helper function to get weather icon HTML
function getWeatherIcon(type) {
    switch(type) {
        case 'sunny':
            return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
        case 'cloudy':
            return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>';
        case 'rainy':
            return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/></svg>';
        case 'snowy':
            return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 15h.01"/><path d="M8 19h.01"/><path d="M12 17h.01"/><path d="M12 21h.01"/><path d="M16 15h.01"/><path d="M16 19h.01"/></svg>';
        default:
            return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/></svg>';
    }
}

// Helper function to get weather color
function getWeatherColor(type) {
    switch(type) {
        case 'sunny': return '#ffbb00';
        case 'cloudy': return '#89a0b0';
        case 'rainy': return '#4a98c9';
        case 'snowy': return '#a6cde7';
        default: return '#ffffff';
    }
}

// Helper function to get culture color based on type
function getCultureColor(type) {
    switch(type) {
        case 'music': return '#e63946';
        case 'art': return '#457b9d';
        case 'food': return '#f2cc8f';
        case 'history': return '#2a9d8f';
        case 'festival': return '#9b5de5';
        default: return '#ffffff';
    }
}

// Helper function to calculate country centroid
function getCountryCentroid(polygon) {
    // If the polygon has pre-calculated centroid properties
    if (polygon.properties && polygon.properties.latitude && polygon.properties.longitude) {
        return {
            lat: polygon.properties.latitude,
            lng: polygon.properties.longitude
        };
    }
    
    // Fallback: calculate approximate centroid from bounding box
    if (polygon.geometry && polygon.geometry.coordinates) {
        // For simplicity, we'll use the first coordinate as a fallback
        // In a real implementation, you would calculate the actual centroid
        const coords = polygon.geometry.coordinates[0][0];
        if (coords && coords.length >= 2) {
            return {
                lat: coords[1],
                lng: coords[0]
            };
        }
    }
    
    // Default fallback
    return {
        lat: 0,
        lng: 0
    };
}
