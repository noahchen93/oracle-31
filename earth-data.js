// Earth Data - Mock data for countries and cultural information

const earthData = {
    // Sample country data for demonstration
    countryData: [
        {
            name: "United States",
            officialName: "United States of America",
            capital: "Washington, D.C.",
            population: "331,000,000",
            region: "Americas",
            subregion: "North America",
            languages: "English",
            currencies: "United States Dollar (USD)",
            flag: "https://flagcdn.com/w320/us.png",
            flagAlt: "Flag of United States",
            coordinates: [37.0902, -95.7129],
            area: "9,833,517 km²",
            timezones: "UTC-4 to UTC-10",
            continents: "North America"
        },
        {
            name: "China",
            officialName: "People's Republic of China",
            capital: "Beijing",
            population: "1,439,323,776",
            region: "Asia",
            subregion: "Eastern Asia",
            languages: "Mandarin",
            currencies: "Renminbi (CNY)",
            flag: "https://flagcdn.com/w320/cn.png",
            flagAlt: "Flag of China",
            coordinates: [35.8617, 104.1954],
            area: "9,596,960 km²",
            timezones: "UTC+8",
            continents: "Asia"
        },
        {
            name: "Brazil",
            officialName: "Federative Republic of Brazil",
            capital: "Brasília",
            population: "212,559,417",
            region: "Americas",
            subregion: "South America",
            languages: "Portuguese",
            currencies: "Brazilian Real (BRL)",
            flag: "https://flagcdn.com/w320/br.png",
            flagAlt: "Flag of Brazil",
            coordinates: [-14.2350, -51.9253],
            area: "8,515,767 km²",
            timezones: "UTC-2 to UTC-5",
            continents: "South America"
        }
    ],
    
    // Sample weather data points
    weatherPoints: [
        { location: "New York", lat: 40.7128, lng: -74.0060, temperature: 22, description: "Partly Cloudy", type: "cloudy" },
        { location: "London", lat: 51.5074, lng: -0.1278, temperature: 18, description: "Rainy", type: "rainy" },
        { location: "Tokyo", lat: 35.6762, lng: 139.6503, temperature: 28, description: "Sunny", type: "sunny" },
        { location: "Sydney", lat: -33.8688, lng: 151.2093, temperature: 15, description: "Windy", type: "cloudy" }
    ],
    
    // Sample cultural points
    culturalPoints: [
        { name: "Eiffel Tower", lat: 48.8584, lng: 2.2945, type: "history", significance: 5 },
        { name: "Carnival", lat: -22.9068, lng: -43.1729, type: "festival", significance: 4 },
        { name: "Jazz Festival", lat: 40.7128, lng: -74.0060, type: "music", significance: 3 },
        { name: "Art Gallery", lat: 51.5074, lng: -0.1278, type: "art", significance: 4 }
    ]
};