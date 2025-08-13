// Cultural Showcase Module
// Handles displaying cultural information like music, cinema, and knowledge

// Initialize the cultural showcase
function initCulturalShowcase() {
    setupMusicSection();
    setupCinemaSection();
    setupKnowledgeSection();
}

// Setup Music Section
function setupMusicSection() {
    const musicSearch = document.getElementById('music-search');
    const musicResults = document.getElementById('music-results');
    
    // Sample music data for initial display
    displayMusicResults(culture_data.music.slice(0, 4));
    
    // Search functionality
    musicSearch.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        if (query.length < 2) {
            displayMusicResults(culture_data.music.slice(0, 4));
            return;
        }
        
        const results = culture_data.music.filter(item => 
            item.artist.toLowerCase().includes(query) || 
            item.genre.toLowerCase().includes(query)
        );
        
        displayMusicResults(results.slice(0, 8));
    });
}

// Display music search results
function displayMusicResults(results) {
    const musicResults = document.getElementById('music-results');
    
    if (results.length === 0) {
        musicResults.innerHTML = '<div class="col-span-2 text-center py-6 text-gray-400">No results found</div>';
        return;
    }
    
    let html = '';
    results.forEach(item => {
        html += `
            <div class="culture-card" data-media-type="music" data-media-id="${item.id}">
                <div class="culture-card-img">
                    <img src="${item.image}" alt="${item.artist}" class="w-full h-full object-cover">
                </div>
                <h4 class="culture-card-title">${item.artist}</h4>
                <p class="culture-card-subtitle">${item.genre}</p>
            </div>
        `;
    });
    
    musicResults.innerHTML = html;
    
    // Add event listeners to cards
    document.querySelectorAll('.culture-card[data-media-type="music"]').forEach(card => {
        card.addEventListener('click', () => {
            const mediaId = card.getAttribute('data-media-id');
            openMediaDetails('music', mediaId);
        });
    });
}

// Setup Cinema Section
function setupCinemaSection() {
    const cinemaSearch = document.getElementById('cinema-search');
    const cinemaResults = document.getElementById('cinema-results');
    
    // Sample cinema data for initial display
    displayCinemaResults(culture_data.cinema.slice(0, 4));
    
    // Search functionality
    cinemaSearch.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        if (query.length < 2) {
            displayCinemaResults(culture_data.cinema.slice(0, 4));
            return;
        }
        
        const results = culture_data.cinema.filter(item => 
            item.title.toLowerCase().includes(query) || 
            item.director.toLowerCase().includes(query) ||
            item.country.toLowerCase().includes(query)
        );
        
        displayCinemaResults(results.slice(0, 8));
    });
}

// Display cinema search results
function displayCinemaResults(results) {
    const cinemaResults = document.getElementById('cinema-results');
    
    if (results.length === 0) {
        cinemaResults.innerHTML = '<div class="col-span-2 text-center py-6 text-gray-400">No results found</div>';
        return;
    }
    
    let html = '';
    results.forEach(item => {
        html += `
            <div class="culture-card" data-media-type="cinema" data-media-id="${item.id}">
                <div class="culture-card-img">
                    <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover">
                </div>
                <h4 class="culture-card-title">${item.title}</h4>
                <p class="culture-card-subtitle">${item.director} (${item.year})</p>
            </div>
        `;
    });
    
    cinemaResults.innerHTML = html;
    
    // Add event listeners to cards
    document.querySelectorAll('.culture-card[data-media-type="cinema"]').forEach(card => {
        card.addEventListener('click', () => {
            const mediaId = card.getAttribute('data-media-id');
            openMediaDetails('cinema', mediaId);
        });
    });
}

// Setup Knowledge Section
function setupKnowledgeSection() {
    const knowledgeSearch = document.getElementById('knowledge-search');
    const knowledgeResults = document.getElementById('knowledge-results');
    
    // Search functionality
    knowledgeSearch.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        if (query.length < 3) {
            knowledgeResults.classList.add('hidden');
            return;
        }
        
        searchKnowledge(query);
    });
    
    // Search on enter key
    knowledgeSearch.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && knowledgeSearch.value.length >= 3) {
            searchKnowledge(knowledgeSearch.value);
        }
    });
}

// Search knowledge base
function searchKnowledge(query) {
    const knowledgeResults = document.getElementById('knowledge-results');
    const knowledgeTitle = document.getElementById('knowledge-title');
    const knowledgeBody = document.getElementById('knowledge-body');
    const knowledgeSource = document.getElementById('knowledge-source');
    
    // Show loading state
    knowledgeResults.classList.remove('hidden');
    knowledgeTitle.textContent = 'Searching...';
    knowledgeBody.innerHTML = '<div class="animate-pulse bg-gray-700 h-4 w-full rounded mb-2"></div>'.repeat(5);
    
    // Find matching knowledge articles
    setTimeout(() => {
        const results = culture_data.knowledge.filter(item => 
            item.title.toLowerCase().includes(query.toLowerCase()) || 
            item.content.toLowerCase().includes(query.toLowerCase())
        );
        
        if (results.length > 0) {
            const article = results[0];
            knowledgeTitle.textContent = article.title;
            knowledgeBody.innerHTML = `<p>${article.content}</p>`;
            knowledgeSource.textContent = article.source;
            knowledgeSource.href = article.sourceUrl;
        } else {
            knowledgeTitle.textContent = 'No results found';
            knowledgeBody.innerHTML = `<p>We couldn't find any information about "${query}". Please try a different search term.</p>`;
            knowledgeSource.textContent = '';
            knowledgeSource.href = '#';
        }
    }, 500);
}

// Open media details modal
function openMediaDetails(type, id) {
    const mediaModal = document.getElementById('media-modal');
    const mediaTitle = document.getElementById('media-title');
    const mediaContainer = document.getElementById('media-container');
    const mediaDescription = document.getElementById('media-description');
    
    let item;
    
    if (type === 'music') {
        item = culture_data.music.find(music => music.id === id);
        mediaTitle.textContent = `${item.artist} - ${item.track}`;
        mediaContainer.innerHTML = `
            <img src="${item.image}" alt="${item.artist}" class="w-full h-full object-cover rounded">
        `;
        mediaDescription.innerHTML = `
            <p class="mb-2"><strong>Genre:</strong> ${item.genre}</p>
            <p class="mb-2"><strong>Album:</strong> ${item.album}</p>
            <p class="mb-2"><strong>Year:</strong> ${item.year}</p>
            <p class="mb-4"><strong>Country:</strong> ${item.country}</p>
            <p>${item.description}</p>
        `;
    } else if (type === 'cinema') {
        item = culture_data.cinema.find(cinema => cinema.id === id);
        mediaTitle.textContent = item.title;
        mediaContainer.innerHTML = `
            <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover rounded">
        `;
        mediaDescription.innerHTML = `
            <p class="mb-2"><strong>Director:</strong> ${item.director}</p>
            <p class="mb-2"><strong>Year:</strong> ${item.year}</p>
            <p class="mb-2"><strong>Country:</strong> ${item.country}</p>
            <p class="mb-4"><strong>Genre:</strong> ${item.genre}</p>
            <p>${item.description}</p>
        `;
    }
    
    // Show modal
    mediaModal.style.opacity = '1';
    mediaModal.style.pointerEvents = 'auto';
}
