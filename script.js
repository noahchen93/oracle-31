document.addEventListener('DOMContentLoaded', () => {
    // Prevent zooming
    window.addEventListener("wheel", (e) => {
        const isPinching = e.ctrlKey;
        if (isPinching) e.preventDefault();
    }, { passive: false });

    // Loading sequence
    const loadingScreen = document.getElementById('loading-screen');
    const loadingBar = document.getElementById('loading-bar');
    const loadingText = document.getElementById('loading-text');
    
    let loadProgress = 0;
    const loadingInterval = setInterval(() => {
        loadProgress += Math.random() * 15;
        if (loadProgress > 100) {
            loadProgress = 100;
            clearInterval(loadingInterval);
            
            loadingText.textContent = 'Initializing 3D globe...';
            
            // Finish loading after globe is ready
            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                loadingScreen.style.pointerEvents = 'none';
                
                // Initialize the experience
                setTimeout(() => {
                    initExperience();
                }, 500);
            }, 800);
        }
        
        loadingBar.style.width = `${loadProgress}%`;
        
        if (loadProgress > 30 && loadProgress < 60) {
            loadingText.textContent = 'Loading geographical data...';
        } else if (loadProgress >= 60 && loadProgress < 90) {
            loadingText.textContent = 'Preparing cultural information...';
        }
    }, 200);
    
    // Main initialization function
    function initExperience() {
        // Initialize global state
        window.appState = {
            currentView: 'globe',
            selectedCountry: null,
            activeGlobeLayers: {
                weather: false,
                population: false,
                culture: false
            },
            activeMapLayers: {
                historical: true,
                museums: true,
                parks: true
            },
            customLandmarks: []
        };

        // Initialize the globe visualization
        initGlobe();
        
        // Initialize the 2D map
        initMap();
        
        // Setup UI event listeners
        setupUIEvents();
        
        // Initialize the search functionality
        initSearch();
        
        // Initialize cultural showcase
        initCulturalShowcase();
        
        // Fetch sample country data for initial showcase
        fetchCountryInfo('United States');
    }
    
    // UI Event Handlers
    function setupUIEvents() {
        // View navigation buttons
        const navButtons = document.querySelectorAll('nav button');
        navButtons.forEach(button => {
            button.addEventListener('click', () => {
                const view = button.getAttribute('data-view');
                switchView(view);
            });
        });
        
        // Mode toggle (switches between globe and map)
        const modeToggle = document.getElementById('mode-toggle');
        modeToggle.addEventListener('click', () => {
            if (window.appState.currentView === 'globe') {
                switchView('map');
            } else if (window.appState.currentView === 'map') {
                switchView('globe');
            } else {
                switchView('globe');
            }
        });
        
        // Search toggle
        const searchToggle = document.getElementById('search-toggle');
        const searchOverlay = document.getElementById('search-overlay');
        const closeSearch = document.getElementById('close-search');
        const globalSearch = document.getElementById('global-search');
        
        searchToggle.addEventListener('click', () => {
            searchOverlay.style.opacity = '1';
            searchOverlay.style.pointerEvents = 'auto';
            globalSearch.focus();
        });
        
        closeSearch.addEventListener('click', () => {
            searchOverlay.style.opacity = '0';
            searchOverlay.style.pointerEvents = 'none';
        });
        
        // Globe layer toggles
        const weatherLayerToggle = document.getElementById('weather-layer-toggle');
        const populationLayerToggle = document.getElementById('population-layer-toggle');
        const cultureLayerToggle = document.getElementById('culture-layer-toggle');
        
        weatherLayerToggle.addEventListener('click', () => {
            toggleGlobeLayer('weather');
            weatherLayerToggle.classList.toggle('bg-teal-900/60');
        });
        
        populationLayerToggle.addEventListener('click', () => {
            toggleGlobeLayer('population');
            populationLayerToggle.classList.toggle('bg-teal-900/60');
        });
        
        cultureLayerToggle.addEventListener('click', () => {
            toggleGlobeLayer('culture');
            cultureLayerToggle.classList.toggle('bg-teal-900/60');
        });
        
        // Map layer toggles
        const historicalToggle = document.getElementById('historical-toggle');
        const museumsToggle = document.getElementById('museums-toggle');
        const parksToggle = document.getElementById('parks-toggle');
        
        historicalToggle.addEventListener('click', () => {
            toggleMapLayer('historical');
            historicalToggle.classList.toggle('bg-teal-900/60');
        });
        
        museumsToggle.addEventListener('click', () => {
            toggleMapLayer('museums');
            museumsToggle.classList.toggle('bg-teal-900/60');
        });
        
        parksToggle.addEventListener('click', () => {
            toggleMapLayer('parks');
            parksToggle.classList.toggle('bg-teal-900/60');
        });
        
        // Add Landmark Modal
        const addLandmarkBtn = document.getElementById('add-landmark');
        const addLandmarkModal = document.getElementById('add-landmark-modal');
        const cancelLandmarkBtn = document.getElementById('cancel-landmark');
        const landmarkForm = document.getElementById('landmark-form');
        
        addLandmarkBtn.addEventListener('click', () => {
            addLandmarkModal.style.opacity = '1';
            addLandmarkModal.style.pointerEvents = 'auto';
            
            // Store current map center to use for the new landmark
            window.newLandmarkPosition = window.map.getCenter();
        });
        
        cancelLandmarkBtn.addEventListener('click', () => {
            addLandmarkModal.style.opacity = '0';
            addLandmarkModal.style.pointerEvents = 'none';
            landmarkForm.reset();
        });
        
        landmarkForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const title = document.getElementById('landmark-title').value;
            const type = document.getElementById('landmark-type').value;
            const description = document.getElementById('landmark-desc').value;
            
            if (title && type && description) {
                // Add custom landmark
                addCustomLandmark({
                    title,
                    type,
                    description,
                    position: window.newLandmarkPosition
                });
                
                // Close the modal
                addLandmarkModal.style.opacity = '0';
                addLandmarkModal.style.pointerEvents = 'none';
                landmarkForm.reset();
            }
        });
        
        // Media modal
        const mediaModal = document.getElementById('media-modal');
        const closeMediaBtn = document.getElementById('close-media');
        
        closeMediaBtn.addEventListener('click', () => {
            mediaModal.style.opacity = '0';
            mediaModal.style.pointerEvents = 'none';
        });
        
        // Globe controls
        const zoomInBtn = document.getElementById('globe-zoom-in');
        const zoomOutBtn = document.getElementById('globe-zoom-out');
        const resetBtn = document.getElementById('globe-reset');
        
        zoomInBtn.addEventListener('click', () => {
            zoomGlobe(1);
        });
        
        zoomOutBtn.addEventListener('click', () => {
            zoomGlobe(-1);
        });
        
        resetBtn.addEventListener('click', () => {
            resetGlobeView();
        });
    }
    
    // View switching function
    function switchView(view) {
        const globeView = document.getElementById('globe-view');
        const mapView = document.getElementById('map-view');
        const cultureView = document.getElementById('culture-view');
        
        // Hide all views first
        globeView.style.opacity = '0.3';
        mapView.style.transform = 'translateX(100%)';
        cultureView.style.display = 'none';
        
        // Show the selected view
        switch(view) {
            case 'globe':
                globeView.style.opacity = '1';
                break;
            case 'map':
                mapView.style.transform = 'translateX(0)';
                setTimeout(() => {
                    // Trigger map resize to ensure proper rendering
                    window.dispatchEvent(new Event('resize'));
                }, 700);
                break;
            case 'culture':
                cultureView.style.display = 'block';
                break;
            case 'weather':
                // Toggle weather layer on the current active view
                if (window.appState.currentView === 'globe') {
                    toggleGlobeLayer('weather');
                    document.getElementById('weather-layer-toggle').classList.toggle('bg-teal-900/60');
                }
                break;
        }
        
        // Update current view in app state
        window.appState.currentView = view;
    }
    
    // Toggle globe visualization layers
    function toggleGlobeLayer(layer) {
        window.appState.activeGlobeLayers[layer] = !window.appState.activeGlobeLayers[layer];
        
        switch(layer) {
            case 'weather':
                toggleWeatherLayer(window.appState.activeGlobeLayers[layer]);
                break;
            case 'population':
                togglePopulationLayer(window.appState.activeGlobeLayers[layer]);
                break;
            case 'culture':
                toggleCultureLayer(window.appState.activeGlobeLayers[layer]);
                break;
        }
    }
    
    // Toggle map layers
    function toggleMapLayer(layer) {
        window.appState.activeMapLayers[layer] = !window.appState.activeMapLayers[layer];
        updateMapLayers();
    }
});
