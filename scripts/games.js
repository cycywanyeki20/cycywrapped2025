// Games Controller - MINUTES VERSION
class CycyWrappedGames {
    constructor(app) {
        this.app = app;
        this.guessArtistGame = null;
        this.spinYearGame = null;
        
        this.init();
    }

    init() {
        this.initGuessArtistGame();
        this.initSpinYearGame();
        this.initConfetti();
    }

    // ===== GUESS THE ARTIST GAME =====
    initGuessArtistGame() {
        const gameContainer = document.getElementById('guess-artist-game');
        if (!gameContainer) return;

        this.guessArtistGame = new GuessArtistGame(this.app.data);
        this.guessArtistGame.init(gameContainer);
    }

    // ===== SPIN THE YEAR GAME =====
    initSpinYearGame() {
        const gameContainer = document.getElementById('spin-year-game');
        if (!gameContainer) return;

        this.spinYearGame = new SpinYearGame(this.app.data);
        this.spinYearGame.init(gameContainer);
    }

    // ===== CONFETTI EFFECT =====
    initConfetti() {
        // Confetti will be created on-demand in the games
        console.log('Confetti system ready! 🎉');
    }

    // Utility function for celebrations
    static celebrate() {
        if (window.simpleConfetti) {
            window.simpleConfetti(1000);
        }
    }
}

// Guess the Artist Game - MINUTES VERSION
class GuessArtistGame {
    constructor(data) {
        this.data = data;
        this.currentRound = 0;
        this.score = 0;
        this.totalRounds = 5;
        this.currentQuestion = null;
        this.gameState = 'idle'; // idle, playing, finished
        
        this.hintTemplates = [
            (artist) => `This artist had ${artist.plays.toLocaleString()} total plays`,
            (artist) => `They were your #${artist.rank} most played artist`,
            (artist) => `You listened to them for ${artist.minutes.toLocaleString()} minutes total`,
            (artist) => `Their top track was "${artist.top_tracks[0]?.track || 'Unknown'}"`,
            (artist) => `They represent ${artist.percent_total}% of your total listening`,
            (artist) => `You discovered them in ${this.getDiscoveryPeriod(artist)}`,
            (artist) => `Their most popular month was ${this.getPeakMonth(artist)}`
        ];
    }

    init(container) {
        this.container = container;
        this.renderGame();
        this.startNewGame();
    }

    renderGame() {
        this.container.querySelector('.game-content').innerHTML = `
            <div class="game-stats-bar">
                <div class="stat-round">Round: <span id="current-round">1</span>/${this.totalRounds}</div>
                <div class="stat-score">Score: <span id="current-score">0</span></div>
            </div>
            
            <div class="hints-container">
                <h4>Can you guess the artist?</h4>
                <div class="hints" id="game-hints"></div>
            </div>
            
            <div class="options-container">
                <div class="options-grid" id="game-options"></div>
            </div>
            
            <div class="game-feedback" id="game-feedback"></div>
            
            <div class="game-controls">
                <button class="game-btn" id="next-round-btn" style="display: none;">
                    Next Round →
                </button>
                <button class="game-btn" id="restart-game-btn" style="display: none;">
                    Play Again
                </button>
            </div>
            
            <div class="game-results" id="game-results" style="display: none;"></div>
        `;

        // Add event listeners
        document.getElementById('next-round-btn')?.addEventListener('click', () => this.nextRound());
        document.getElementById('restart-game-btn')?.addEventListener('click', () => this.startNewGame());
    }

    startNewGame() {
        this.currentRound = 0;
        this.score = 0;
        this.gameState = 'playing';
        this.updateGameStats();
        this.nextRound();
        
        // Hide results, show game
        document.getElementById('game-results').style.display = 'none';
        document.getElementById('restart-game-btn').style.display = 'none';
    }

    nextRound() {
        if (this.currentRound >= this.totalRounds) {
            this.finishGame();
            return;
        }

        this.currentRound++;
        this.updateGameStats();
        
        // Hide feedback and next button
        document.getElementById('game-feedback').style.display = 'none';
        document.getElementById('next-round-btn').style.display = 'none';

        // Generate new question
        this.generateQuestion();
        this.renderQuestion();
    }

    generateQuestion() {
        // Get random artist (excluding #1 to make it challenging)
        const availableArtists = this.data.top_artists.filter(artist => artist.rank > 1 && artist.rank <= 10);
        const correctArtist = availableArtists[Math.floor(Math.random() * availableArtists.length)];
        
        // Get wrong options (other artists)
        const wrongOptions = this.data.top_artists
            .filter(artist => artist.rank !== correctArtist.rank && artist.rank <= 15)
            .sort(() => Math.random() - 0.5)
            .slice(0, 2);

        // Select random hints
        const shuffledHints = [...this.hintTemplates].sort(() => Math.random() - 0.5);
        const selectedHints = shuffledHints.slice(0, 3).map(template => template(correctArtist));

        this.currentQuestion = {
            correctArtist,
            options: [correctArtist, ...wrongOptions].sort(() => Math.random() - 0.5),
            hints: selectedHints
        };
    }

    renderQuestion() {
        const { hints, options } = this.currentQuestion;

        // Render hints
        document.getElementById('game-hints').innerHTML = hints
            .map(hint => `<div class="hint-item">${hint}</div>`)
            .join('');

        // Render options
        document.getElementById('game-options').innerHTML = options
            .map(artist => `
                <button class="option-btn" data-artist-id="${artist.rank}">
                    ${artist.artist}
                </button>
            `)
            .join('');

        // Add event listeners to options
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.checkAnswer(e.target.dataset.artistId));
        });
    }

    checkAnswer(selectedArtistId) {
        const { correctArtist } = this.currentQuestion;
        const isCorrect = parseInt(selectedArtistId) === correctArtist.rank;
        
        // Disable all buttons
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.disabled = true;
            if (parseInt(btn.dataset.artistId) === correctArtist.rank) {
                btn.classList.add('correct');
            } else if (parseInt(btn.dataset.artistId) === parseInt(selectedArtistId)) {
                btn.classList.add('incorrect');
            }
        });

        // Show feedback
        const feedback = document.getElementById('game-feedback');
        feedback.textContent = isCorrect 
            ? `🎉 Correct! It was ${correctArtist.artist}!` 
            : `❌ Not quite! It was ${correctArtist.artist}.`;
        feedback.className = `game-feedback ${isCorrect ? 'correct' : 'incorrect'}`;
        feedback.style.display = 'block';

        // Update score
        if (isCorrect) {
            this.score++;
            this.updateGameStats();
            CycyWrappedGames.celebrate();
        }

        // Show next button
        document.getElementById('next-round-btn').style.display = 'block';
    }

    finishGame() {
        this.gameState = 'finished';
        
        const percentage = Math.round((this.score / this.totalRounds) * 100);
        let message, emoji;
        
        if (percentage >= 80) {
            message = "Music Guru! You know your tunes inside out!";
            emoji = "🎵";
        } else if (percentage >= 60) {
            message = "Solid knowledge! You're definitely paying attention.";
            emoji = "👍";
        } else if (percentage >= 40) {
            message = "Good effort! Time to rediscover your library.";
            emoji = "🤔";
        } else {
            message = "Were you listening with your eyes closed? 😅";
            emoji = "😴";
        }

        document.getElementById('game-results').innerHTML = `
            <div class="results-card">
                <div class="results-emoji">${emoji}</div>
                <h3>Game Complete!</h3>
                <div class="final-score">${this.score}/${this.totalRounds} (${percentage}%)</div>
                <p class="results-message">${message}</p>
                <button class="share-btn" data-share-type="guess-game">
                    Share Your Score
                </button>
            </div>
        `;
        
        document.getElementById('game-results').style.display = 'block';
        document.getElementById('restart-game-btn').style.display = 'block';
        document.getElementById('next-round-btn').style.display = 'none';

        // Initialize share button
        this.initShareButton();
    }

    updateGameStats() {
        const roundElement = document.getElementById('current-round');
        const scoreElement = document.getElementById('current-score');
        
        if (roundElement) roundElement.textContent = this.currentRound;
        if (scoreElement) scoreElement.textContent = this.score;
    }

    initShareButton() {
        const shareBtn = document.querySelector('[data-share-type="guess-game"]');
        if (shareBtn && window.wrappedShare) {
            shareBtn.addEventListener('click', () => {
                const shareText = `I scored ${this.score}/${this.totalRounds} on the Artist Guessing Game! How well do you know your Spotify Wrapped?`;
                window.wrappedShare.shareText(shareText);
            });
        }
    }

    getDiscoveryPeriod(artist) {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                       'July', 'August', 'September', 'October', 'November', 'December'];
        const firstListenIndex = artist.monthly.findIndex(plays => plays > 0);
        return firstListenIndex >= 0 ? months[firstListenIndex] : 'recently';
    }

    getPeakMonth(artist) {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                       'July', 'August', 'September', 'October', 'November', 'December'];
        const maxPlays = Math.max(...artist.monthly);
        const peakIndex = artist.monthly.indexOf(maxPlays);
        return peakIndex >= 0 ? months[peakIndex] : 'unknown';
    }
}

// Spin the Year Game - MINUTES VERSION
class SpinYearGame {
    constructor(data) {
        this.data = data;
        this.isSpinning = false;
        this.results = [];
        
        this.wheelSegments = [
            { type: 'top_artist', label: 'Top Artist', weight: 2 },
            { type: 'top_track', label: 'Top Track', weight: 2 },
            { type: 'total_minutes', label: 'Listening Time', weight: 1 },
            { type: 'discovery', label: 'Discovery', weight: 2 },
            { type: 'binge_day', label: 'Binge Day', weight: 1 },
            { type: 'unique_artists', label: 'Artist Diversity', weight: 1 },
            { type: 'personality', label: 'Music Personality', weight: 1 }
        ];
    }

    init(container) {
        this.container = container;
        this.renderGame();
    }

    renderGame() {
        this.container.querySelector('.game-content').innerHTML = `
            <div class="wheel-game">
                <div class="wheel-container">
                    <div class="wheel" id="spin-wheel">
                        ${this.wheelSegments.map((segment, index) => `
                            <div class="wheel-segment" style="transform: rotate(${index * (360 / this.wheelSegments.length)}deg)">
                                <span>${segment.label}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="wheel-center"></div>
                    <div class="wheel-pointer"></div>
                </div>
                
                <button class="spin-btn" id="spin-btn" ${this.isSpinning ? 'disabled' : ''}>
                    🎯 Spin the Year!
                </button>
                
                <div class="results-history" id="results-history" style="display: none;">
                    <h4>Your Spins</h4>
                    <div class="history-list" id="history-list"></div>
                </div>
                
                <div class="result-card" id="result-card">
                    <div class="result-content" id="result-content"></div>
                    <button class="share-btn" id="result-share-btn" style="display: none;">
                        Share This Insight
                    </button>
                </div>
            </div>
        `;

        // Add event listener
        document.getElementById('spin-btn').addEventListener('click', () => this.spinWheel());
    }

    spinWheel() {
        if (this.isSpinning) return;
        
        this.isSpinning = true;
        const spinBtn = document.getElementById('spin-btn');
        const wheel = document.getElementById('spin-wheel');
        
        spinBtn.disabled = true;
        spinBtn.textContent = 'Spinning...';
        
        // Calculate random rotation (multiple full rotations + segment offset)
        const segmentAngle = 360 / this.wheelSegments.length;
        const extraRotations = 5; // Number of full rotations before stopping
        const randomSegment = this.getRandomSegment();
        const targetRotation = (extraRotations * 360) + (randomSegment.index * segmentAngle) + (Math.random() * segmentAngle);
        
        // Apply spin animation
        wheel.style.transition = 'transform 4s cubic-bezier(0.2, 0.8, 0.3, 1)';
        wheel.style.transform = `rotate(${targetRotation}deg)`;
        
        // Show result after spin completes
        setTimeout(() => {
            this.showResult(randomSegment.segment);
            this.isSpinning = false;
            spinBtn.disabled = false;
            spinBtn.textContent = '🎯 Spin Again!';
        }, 4200);
    }

    getRandomSegment() {
        // Weighted random selection
        const totalWeight = this.wheelSegments.reduce((sum, segment) => sum + segment.weight, 0);
        let random = Math.random() * totalWeight;
        
        for (let i = 0; i < this.wheelSegments.length; i++) {
            random -= this.wheelSegments[i].weight;
            if (random <= 0) {
                return { segment: this.wheelSegments[i], index: i };
            }
        }
        
        return { segment: this.wheelSegments[0], index: 0 };
    }

    showResult(segment) {
        const result = this.generateResult(segment.type);
        this.results.unshift(result);
        
        // Show result card
        const resultCard = document.getElementById('result-card');
        const resultContent = document.getElementById('result-content');
        const shareBtn = document.getElementById('result-share-btn');
        
        resultContent.innerHTML = `
            <div class="result-emoji">${result.emoji}</div>
            <div class="result-title">${result.title}</div>
            <div class="result-value">${result.value}</div>
            <div class="result-description">${result.description}</div>
        `;
        
        resultCard.classList.add('active');
        
        // Show share button
        shareBtn.style.display = 'block';
        shareBtn.onclick = () => this.shareResult(result);
        
        // Update history
        this.updateHistory();
        
        // Celebrate!
        CycyWrappedGames.celebrate();
    }

    generateResult(type) {
        switch (type) {
            case 'top_artist':
                const topArtist = this.data.top_artists[0];
                return {
                    emoji: '👑',
                    title: 'Your Reigning Champion',
                    value: topArtist.artist,
                    description: `With ${topArtist.plays.toLocaleString()} plays (${topArtist.minutes.toLocaleString()} minutes), ${topArtist.artist} dominated ${topArtist.percent_total}% of your year`,
                    shareText: `My top artist of 2025 was ${topArtist.artist} with ${topArtist.plays.toLocaleString()} plays! 👑`
                };
                
            case 'top_track':
                const topTrack = this.data.top_tracks[0];
                return {
                    emoji: '🎵',
                    title: 'Your Signature Song',
                    value: `"${topTrack.track}"`,
                    description: `By ${topTrack.artist}, played ${topTrack.plays} times (${topTrack.minutes} minutes), mostly in ${topTrack.peak_month}`,
                    shareText: `My most played track of 2025 was "${topTrack.track}" by ${topTrack.artist}! 🎵`
                };
                
            case 'total_minutes':
                const totalMinutes = this.data.summary.total_minutes;
                const days = (totalMinutes / 60 / 24).toFixed(1);
                return {
                    emoji: '⏰',
                    title: 'Time Well Spent',
                    value: `${totalMinutes.toLocaleString()} minutes`,
                    description: `That's ${days} full days of non-stop music! You truly lived in your soundtrack`,
                    shareText: `I listened to ${totalMinutes.toLocaleString()} minutes of music in 2025 - that's ${days} days straight! ⏰`
                };
                
            case 'discovery':
                const discoveryScore = this.data.summary.discovery_score;
                const uniqueArtists = this.data.summary.unique_artists;
                return {
                    emoji: '🔍',
                    title: 'Musical Explorer',
                    value: `${discoveryScore}% Discovery Score`,
                    description: `You discovered ${uniqueArtists.toLocaleString()} unique artists - always seeking new sounds!`,
                    shareText: `I discovered ${uniqueArtists} unique artists in 2025 with a ${discoveryScore}% discovery score! 🔍`
                };
                
            case 'binge_day':
                const binge = this.data.daily_binges?.[0];
                if (binge) {
                    const date = new Date(binge.date).toLocaleDateString('en-US', { 
                        month: 'long', 
                        day: 'numeric' 
                    });
                    return {
                        emoji: '🔥',
                        title: 'Ultimate Binge Day',
                        value: `${binge.plays} plays`,
                        description: `On ${date}, you played ${binge.artist} ${binge.plays} times in one day! Now that's dedication`,
                        shareText: `On ${date}, I played ${binge.artist} ${binge.plays} times in one day! Now that's a binge session! 🔥`
                    };
                }
                // Fallback
                return this.generateResult('unique_artists');
                
            case 'unique_artists':
                const artists = this.data.summary.unique_artists;
                return {
                    emoji: '🌈',
                    title: 'Diverse Taste',
                    value: `${artists.toLocaleString()} artists`,
                    description: `Your musical palette spans ${artists.toLocaleString()} different creators - true versatility!`,
                    shareText: `I listened to ${artists.toLocaleString()} different artists in 2025 - talk about diverse taste! 🌈`
                };
                
            case 'personality':
                const personality = this.data.personality.primary;
                return {
                    emoji: '🎭',
                    title: 'Your Music Personality',
                    value: personality,
                    description: this.data.personality.description,
                    shareText: `My 2025 music personality is: ${personality} - ${this.data.personality.description} 🎭`
                };
                
            default:
                return this.generateResult('top_artist');
        }
    }

    updateHistory() {
        const historyContainer = document.getElementById('results-history');
        const historyList = document.getElementById('history-list');
        
        if (this.results.length > 0) {
            historyContainer.style.display = 'block';
            
            historyList.innerHTML = this.results.slice(0, 5).map(result => `
                <div class="history-item">
                    <span class="history-emoji">${result.emoji}</span>
                    <span class="history-text">${result.title}</span>
                </div>
            `).join('');
        }
    }

    shareResult(result) {
        if (window.wrappedShare) {
            window.wrappedShare.shareText(result.shareText);
        }
    }
}

// Simple Confetti Implementation (same as before)
function createSimpleConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return null;
    
    const ctx = canvas.getContext('2d');
    let confettiParticles = [];
    
    // Set canvas size
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Confetti particle class
    class ConfettiParticle {
        constructor() {
            this.reset();
        }
        
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = -20;
            this.size = Math.random() * 10 + 5;
            this.speed = Math.random() * 3 + 2;
            this.angle = Math.random() * 360;
            this.spin = Math.random() * 10 - 5;
            this.color = this.randomColor();
            this.wobble = Math.random() * 2 - 1;
        }
        
        randomColor() {
            const colors = [
                '#1DB954', '#FF6B35', '#FFD700', '#9B59B6', '#3498DB',
                '#E74C3C', '#2ECC71', '#F39C12', '#8E44AD', '#1ABC9C'
            ];
            return colors[Math.floor(Math.random() * colors.length)];
        }
        
        update() {
            this.y += this.speed;
            this.x += this.wobble;
            this.angle += this.spin;
            
            // Reset if off screen
            if (this.y > canvas.height) {
                this.reset();
            }
        }
        
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.angle * Math.PI / 180);
            
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
            
            ctx.restore();
        }
    }
    
    // Create confetti particles
    function createConfetti(count = 50) {
        for (let i = 0; i < count; i++) {
            confettiParticles.push(new ConfettiParticle());
        }
    }
    
    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        confettiParticles.forEach((particle, index) => {
            particle.update();
            particle.draw();
        });
        
        // Remove old particles
        confettiParticles = confettiParticles.filter(particle => particle.y <= canvas.height);
        
        requestAnimationFrame(animate);
    }
    
    // Start animation
    animate();
    
    return function triggerConfetti(duration = 1000) {
        createConfetti(100);
        
        // Clear after duration
        setTimeout(() => {
            confettiParticles = [];
        }, duration);
    };
}

// Initialize games when app is ready
function initializeGames(app) {
    if (app.initialized) {
        window.cycyWrappedGames = new CycyWrappedGames(app);
    } else {
        // Wait for app to initialize
        const checkApp = setInterval(() => {
            if (app.initialized) {
                clearInterval(checkApp);
                window.cycyWrappedGames = new CycyWrappedGames(app);
            }
        }, 100);
    }
}

// Initialize confetti system
document.addEventListener('DOMContentLoaded', () => {
    window.simpleConfetti = createSimpleConfetti();
});

// Export for global access
window.CycyWrappedGames = CycyWrappedGames;
window.GuessArtistGame = GuessArtistGame;
window.SpinYearGame = SpinYearGame;