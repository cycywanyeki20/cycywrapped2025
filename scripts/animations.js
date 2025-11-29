// Page management
let currentPage = 0;
const totalPages = 5;
const pages = document.querySelectorAll('.page');
const dots = document.querySelectorAll('.dot');
const progressFill = document.querySelector('.progress-fill');
const progressText = document.querySelector('.progress-text');

// Artist data
const topArtists = [
    { name: "Young Dolph", plays: 87180, mins: 72.2 },
    { name: "SHIPU", plays: 52920, mins: 27.3 },
    { name: "Taylor Swift", plays: 31500, mins: 31.5 },
    { name: "NCTS", plays: 30660, mins: 12.1 },
    { name: "Alan Walker", plays: 16500, mins: 13.0 },
    { name: "Gracie Abrams", plays: 15480, mins: 13.8 },
    { name: "Infraction", plays: 15240, mins: 9.4 },
    { name: "Forrest Frank", plays: 12780, mins: 10.1 },
    { name: "Paper Route EMPIRE", plays: 11640, mins: 10.9 },
    { name: "Key Glock", plays: 11340, mins: 8.1 }
];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    // Start counting animations
    animateNumbers();
    
    // Populate top artists
    populateArtists();
    
    // Add keyboard navigation
    document.addEventListener('keydown', handleKeyPress);
    
    // Add swipe support for mobile
    enableSwipe();
});

function animateNumbers() {
    const counters = document.querySelectorAll('[data-count]');
    
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-count'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            counter.textContent = Math.floor(current).toLocaleString();
        }, 16);
    });
}

function populateArtists() {
    const artistsList = document.querySelector('.artists-list');
    
    topArtists.forEach((artist, index) => {
        const artistCard = document.createElement('div');
        artistCard.className = 'artist-card';
        artistCard.style.animationDelay = `${index * 0.1}s`;
        
        artistCard.innerHTML = `
            <div class="artist-rank">${index + 1}</div>
            <div class="artist-info">
                <div class="artist-name">${artist.name}</div>
                <div class="artist-plays">${artist.plays.toLocaleString()} plays</div>
            </div>
            <div class="artist-hours">${artist.hours} hrs</div>
        `;
        
        artistsList.appendChild(artistCard);
    });
}

function nextPage() {
    if (currentPage < totalPages - 1) {
        goToPage(currentPage + 1);
    }
}

function prevPage() {
    if (currentPage > 0) {
        goToPage(currentPage - 1);
    }
}

function goToPage(pageIndex) {
    // Hide current page
    pages[currentPage].classList.remove('active');
    dots[currentPage].classList.remove('active');
    
    // Show new page
    pages[pageIndex].classList.add('active');
    dots[pageIndex].classList.add('active');
    
    // Update progress
    currentPage = pageIndex;
    updateProgress();
    
    // Trigger animations for specific pages
    if (pageIndex === 3) { // Artists page
        animateArtistCards();
    }
}

function updateProgress() {
    const progress = ((currentPage + 1) / totalPages) * 100;
    progressFill.style.width = `${progress}%`;
    progressText.textContent = `${currentPage + 1}/${totalPages}`;
}

function animateArtistCards() {
    const cards = document.querySelectorAll('.artist-card');
    cards.forEach((card, index) => {
        card.style.animation = `fadeInUp 0.6s ease-out ${index * 0.1}s both`;
    });
}

function handleKeyPress(e) {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        nextPage();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        prevPage();
    }
}

function enableSwipe() {
    let startX = 0;
    let endX = 0;
    
    document.addEventListener('touchstart', e => {
        startX = e.changedTouches[0].screenX;
    });
    
    document.addEventListener('touchend', e => {
        endX = e.changedTouches[0].screenX;
        handleSwipe();
    });
    
    function handleSwipe() {
        const diff = startX - endX;
        const swipeThreshold = 50;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextPage(); // Swipe left
            } else {
                prevPage(); // Swipe right
            }
        }
    }
}

function shareResults() {
    if (navigator.share) {
        navigator.share({
            title: 'My Spotify Wrapped 2025 Analysis',
            text: 'Check out my personalized Spotify Wrapped analysis with 32,340 Mins of listening insights!',
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard! Share your wrapped results.');
    }
}

// Add some CSS animations via JavaScript
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .artist-card {
        opacity: 0;
        animation-fill-mode: both;
    }
`;
document.head.appendChild(style);