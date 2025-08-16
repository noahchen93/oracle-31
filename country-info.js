// Country information module
// Handles retrieving and displaying country data

// Fetch country information from REST Countries API
function fetchCountryInfo(countryName) {
    if (!countryName) return;
    
    console.log('Fetching info for country:', countryName);
    
    // If we have data in our earth-data.js file, use that first
    const mockData = getMockCountryData(countryName);
    if (mockData) {
        console.log('Using mock data for:', countryName);
        displayCountryInfo(mockData);
        return;
    }
    
    // Otherwise try to fetch from the API
    const apiUrl = `https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}`;
    console.log('Fetching from API:', apiUrl);
    
    axios.get(apiUrl)
        .then(response => {
            console.log('API response:', response.data);
            if (response.data && response.data.length > 0) {
                const country = response.data[0];
                processCountryData(country);
            } else {
                console.error('Country not found');
            }
        })
        .catch(error => {
            console.error('Error fetching country data:', error);
            // Fallback to mock data for demonstration
            const fallbackData = getFallbackCountryData(countryName);
            displayCountryInfo(fallbackData);
        });
}

// Process country data from REST Countries API
function processCountryData(country) {
    const countryData = {
        name: country.name.common,
        officialName: country.name.official,
        capital: country.capital ? country.capital[0] : 'N/A',
        population: country.population.toLocaleString(),
        region: country.region,
        subregion: country.subregion || 'N/A',
        languages: country.languages ? Object.values(country.languages).join(', ') : 'N/A',
        currencies: country.currencies ? Object.values(country.currencies).map(c => `${c.name} (${c.symbol})`).join(', ') : 'N/A',
        flag: country.flags.svg,
        flagAlt: country.flags.alt || `Flag of ${country.name.common}`,
        coordinates: [country.latlng[0], country.latlng[1]],
        area: country.area ? `${country.area.toLocaleString()} km²` : 'N/A',
        timezones: country.timezones ? country.timezones.join(', ') : 'N/A',
        continents: country.continents ? country.continents.join(', ') : 'N/A'
    };
    
    displayCountryInfo(countryData);
}

// Display country information on the UI
function displayCountryInfo(countryData) {
    console.log('Displaying country info:', countryData);
    
    const countryInfoCard = document.getElementById('country-info-card');
    const countryName = document.getElementById('country-name');
    const countryDetails = document.getElementById('country-details');
    
    // Check if elements exist
    if (!countryInfoCard || !countryName || !countryDetails) {
        console.error('Country info elements not found in DOM');
        return;
    }
    
    // Update card title
    countryName.textContent = countryData.name;
    
    // Build card content
    let detailsHTML = `
        <div class="flex items-center mb-4">
            <div class="w-16 h-10 bg-gray-800 overflow-hidden rounded mr-3 flex items-center justify-center">
                <img src="${countryData.flag}" alt="${countryData.flagAlt}" class="max-w-full max-h-full object-cover">
            </div>
            <div>
                <div class="text-sm text-gray-400">Official Name</div>
                <div>${countryData.officialName}</div>
            </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4 mb-4">
            <div>
                <div class="text-sm text-gray-400">Capital</div>
                <div>${countryData.capital}</div>
            </div>
            <div>
                <div class="text-sm text-gray-400">Population</div>
                <div>${countryData.population}</div>
            </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4 mb-4">
            <div>
                <div class="text-sm text-gray-400">Region</div>
                <div>${countryData.region}</div>
            </div>
            <div>
                <div class="text-sm text-gray-400">Subregion</div>
                <div>${countryData.subregion}</div>
            </div>
        </div>
        
        <div class="mb-4">
            <div class="text-sm text-gray-400">Languages</div>
            <div>${countryData.languages}</div>
        </div>
        
        <div class="mb-4">
            <div class="text-sm text-gray-400">Currencies</div>
            <div>${countryData.currencies}</div>
        </div>
        
        <div class="flex justify-between">
            <button id="explore-culture-btn" class="px-3 py-2 bg-teal-900/60 hover:bg-teal-800/80 rounded text-sm transition-colors">
                Explore Culture
            </button>
            <button id="view-on-map-btn" class="px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded text-sm transition-colors">
                View on Map
            </button>
        </div>
    `;
    
    // Update card content
    countryDetails.innerHTML = detailsHTML;
    
    // Show the card with animation
    countryInfoCard.style.opacity = 1;
    countryInfoCard.style.transform = 'translateY(0)';
    
    // Add event listeners to buttons
    setTimeout(() => {
        const exploreBtn = document.getElementById('explore-culture-btn');
        const viewBtn = document.getElementById('view-on-map-btn');
        
        if (exploreBtn) {
            exploreBtn.addEventListener('click', () => {
                // Switch to culture view and focus on this country
                switchView('culture');
                // Pre-populate search with country name
                document.getElementById('knowledge-search').value = countryData.name;
                // Trigger search
                searchKnowledge(countryData.name);
            });
        }
        
        if (viewBtn) {
            viewBtn.addEventListener('click', () => {
                // Switch to map view and center on country coordinates
                switchView('map');
                // Center map on country coordinates
                setTimeout(() => {
                    centerMapOnCoordinates(countryData.coordinates[0], countryData.coordinates[1], 5);
                }, 800);
            });
        }
    }, 100); // Small delay to ensure DOM is updated
}

// Get mock country data from our local database
function getMockCountryData(countryName) {
    if (typeof earthData === 'undefined' || !earthData.countryData) {
        console.log('Earth data not available');
        return null;
    }
    
    console.log('Searching for country:', countryName);
    console.log('Available countries:', earthData.countryData.map(c => c.name));
    
    // Find the country in our mock data
    const country = earthData.countryData.find(c => 
        c.name.toLowerCase() === countryName.toLowerCase() || 
        (c.officialName && c.officialName.toLowerCase() === countryName.toLowerCase())
    );
    
    console.log('Found country:', country);
    return country;
}

// Fallback mock data for when API calls fail
function getFallbackCountryData(countryName) {
    // Default fallback data
    return {
        name: countryName,
        officialName: countryName,
        capital: 'Capital City',
        population: '10,000,000',
        region: 'Region',
        subregion: 'Subregion',
        languages: 'Languages',
        currencies: 'Currency (Symbol)',
        flag: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Flag_of_the_United_Nations.svg/800px-Flag_of_the_United_Nations.svg.png',
        flagAlt: `Flag of ${countryName}`,
        coordinates: [0, 0],
        area: '100,000 km²',
        timezones: 'UTC+0',
        continents: 'Continent'
    };
}
