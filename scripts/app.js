// Main Application Controller - MINUTES VERSION
class CycyWrappedApp {
    constructor() {
        this.data = null;
        this.currentSection = 'hero';
        this.initialized = false;
        this.reducedMotion = false;
        
        this.init();
    }

    async init() {
        try {
            // Load data
            await this.loadData();
            
            // Initialize components
            this.initNavigation();
            this.initReducedMotion();
            this.initCounters();
            this.initSections();
            this.initShare();
            
            // Populate data
            this.populateOverview();
            this.populateArtists();
            this.populateTracks();
            this.populateDuos();
            this.populateDiversity();
            this.populatePersonality();
            
            this.initialized = true;
            console.log('🎵 Cycy Wrapped App initialized successfully!');
            
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.showError('Failed to load your wrapped data. Please refresh the page.');
        }
    }

    async loadData() {
        // Try to load from external JSON first
        try {
            const response = await fetch('data/insights.json');
            if (response.ok) {
                this.data = await response.json();
                return;
            }
        } catch (error) {
            console.warn('Could not load external data file, using fallback');
        }
        
        // Fallback to inline data or window variable
        if (typeof window.INSIGHTS !== 'undefined') {
            this.data = window.INSIGHTS;
        } else {
            // Ultimate fallback - minimal data structure
            this.data = this.getFallbackData();
        }
    }

    getFallbackData() {
        return {
            summary: {
                total_minutes: 32340.0,
                music_minutes: 32280.9,
                total_streams: 12053,
                unique_artists: 907,
                unique_tracks: 2741,
                discovery_score: 7.5,
                avg_plays_per_artist: 13.3,
                max_daily_plays: 86
            },
            top_artists: [
                {
                    rank: 1,
                    artist: "Young Dolph",
                    plays: 1453,
                    minutes: 4332,
                    percent_total: 12.1,
                    monthly: [120, 135, 110, 95, 130, 145, 160, 140, 125, 115, 105, 73],
                    top_tracks: [
                        {track: "Yeeh Yeeh", plays: 170, minutes: 360},
                        {track: "What u see is what u get", plays: 73, minutes: 198},
                        {track: "Penguins", plays: 68, minutes: 252}
                    ]
                }
            ],
            top_tracks: [
                {
                    rank: 1,
                    artist: "NCTS",
                    track: "GATA NINA",
                    plays: 174,
                    minutes: 216,
                    peak_month: "March"
                }
            ],
            duos: [
                {
                    artists: ["Young Dolph", "Key Glock"],
                    combined_plays: 1642,
                    combined_minutes: 4812,
                    percent_total: 13.6,
                    breakdown: {
                        "Young Dolph": 1453,
                        "Key Glock": 189
                    }
                }
            ],
            personality: {
                primary: "🔥 THE SUPERFAN",
                description: "Deep loyalty to your favorite artists with remarkable consistency",
                traits: [
                    {
                        trait: "Artist Loyalty",
                        score: 95,
                        description: "You develop deep connections with specific artists"
                    }
                ]
            },
            discovery: {
                new_artists_per_quarter: [45, 52, 68, 62],
                genre_diversity: 8.2,
                mainstream_score: 65
            }
        };
    }

    initNavigation() {
        // Mobile menu toggle
        const navToggle = document.querySelector('.nav-toggle');
        const navLinks = document.querySelector('.nav-links');
        
        if (navToggle && navLinks) {
            navToggle.addEventListener('click', () => {
                navLinks.classList.toggle('active');
                navToggle.setAttribute('aria-expanded', 
                    navLinks.classList.contains('active'));
            });
        }

        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                this.scrollToSection(targetId);
                
                // Close mobile menu if open
                if (navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    navToggle.setAttribute('aria-expended', 'false');
                }
            });
        });

        // Intersection Observer for active navigation
        this.initSectionObserver();
    }

    initSectionObserver() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const currentSection = entry.target.id;
                    this.currentSection = currentSection;
                    
                    // Update navigation
                    navLinks.forEach(link => {
                        link.classList.toggle('active', 
                            link.getAttribute('href') === `#${currentSection}`);
                    });
                    
                    // Update progress
                    this.updateProgress(currentSection);
                    
                    // Trigger section-specific animations
                    this.animateSection(currentSection);
                }
            });
        }, {
            threshold: 0.5,
            rootMargin: '-20% 0px -20% 0px'
        });

        sections.forEach(section => observer.observe(section));
    }

    updateProgress(sectionId) {
        const sections = ['hero', 'overview', 'artists', 'tracks', 'duos', 'diversity', 'personality', 'games', 'about'];
        const currentIndex = sections.indexOf(sectionId);
        const progress = ((currentIndex + 1) / sections.length) * 100;
        
        const progressFill = document.querySelector('.progress-fill');
        const progressText = document.querySelector('.progress-text');
        
        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }
        if (progressText) {
            progressText.textContent = `${currentIndex + 1}/${sections.length}`;
        }
    }

    initReducedMotion() {
        // Check user preference
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        // Motion toggle button
        const motionToggle = document.getElementById('motion-toggle');
        if (motionToggle) {
            motionToggle.addEventListener('click', () => {
                this.reducedMotion = !this.reducedMotion;
                this.updateMotionPreference();
            });
            
            this.updateMotionPreference();
        }
    }

    updateMotionPreference() {
        const motionToggle = document.getElementById('motion-toggle');
        if (motionToggle) {
            const icon = motionToggle.querySelector('.motion-icon');
            if (this.reducedMotion) {
                motionToggle.setAttribute('aria-label', 'Enable animations');
                icon.textContent = '🌀';
                document.documentElement.style.setProperty('--transition-fast', '0.01s');
                document.documentElement.style.setProperty('--transition-normal', '0.01s');
                document.documentElement.style.setProperty('--transition-slow', '0.01s');
            } else {
                motionToggle.setAttribute('aria-label', 'Reduce motion');
                icon.textContent = '⚡';
                document.documentElement.style.setProperty('--transition-fast', '0.2s ease');
                document.documentElement.style.setProperty('--transition-normal', '0.3s ease');
                document.documentElement.style.setProperty('--transition-slow', '0.5s ease');
            }
        }
    }

    initCounters() {
        // Animate number counters
        const counters = document.querySelectorAll('.counter');
        
        counters.forEach(counter => {
            let target;
            
            // Handle different data targets
            if (counter.getAttribute('data-target') === '539') {
                // Use total minutes directly
                target = Math.round(this.data.summary.total_minutes);
            } else {
                target = parseInt(counter.getAttribute('data-target'));
            }
            
            const duration = 2000;
            const startTime = performance.now();
            
            const animateCount = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Easing function
                const easeOutQuart = 1 - Math.pow(1 - progress, 4);
                const currentValue = Math.floor(target * easeOutQuart);
                
                counter.textContent = currentValue.toLocaleString();
                
                if (progress < 1) {
                    requestAnimationFrame(animateCount);
                } else {
                    counter.textContent = target.toLocaleString();
                }
            };
            
            // Start animation when counter is in view
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !counter.classList.contains('animated')) {
                        counter.classList.add('animated');
                        requestAnimationFrame(animateCount);
                    }
                });
            });
            
            observer.observe(counter);
        });
    }

    initSections() {
        // Initialize section-specific functionality
        this.initArtistModal();
        this.initRadialMeter();
    }

    initArtistModal() {
        const modal = document.getElementById('artist-modal');
        const modalContent = document.getElementById('modal-content');
        const closeBtn = document.querySelector('.modal-close');
        
        if (!modal || !modalContent) return;
        
        // Close modal
        const closeModal = () => {
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = 'auto';
        };
        
        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
        }
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') {
                closeModal();
            }
        });
        
        // Store reference for other components
        this.modal = modal;
        this.modalContent = modalContent;
        this.closeModal = closeModal;
    }

    initRadialMeter() {
        const radialProgress = document.querySelector('.radial-progress');
        if (!radialProgress) return;
        
        const circumference = 2 * Math.PI * 45;
        const daysListened = (this.data.summary.total_minutes / 60 / 24);
        const offset = circumference - (circumference * daysListened / 365);
        
        if (this.reducedMotion) {
            radialProgress.style.strokeDashoffset = offset;
        } else {
            // Animate the radial progress
            setTimeout(() => {
                radialProgress.style.transition = 'stroke-dashoffset 2s cubic-bezier(0.4, 0, 0.2, 1)';
                radialProgress.style.strokeDashoffset = offset;
            }, 500);
        }
    }

    populateOverview() {
        const statsGrid = document.querySelector('.stats-grid');
        if (!statsGrid || !this.data?.summary) return;
        
        const { summary } = this.data;
        
        const daysListened = (summary.total_minutes / 60 / 24).toFixed(1);
        
        const stats = [
            {
                number: summary.total_minutes.toLocaleString(),
                label: 'Minutes Listened',
                subtext: `${daysListened} days of non-stop music`
            },
            {
                number: summary.total_streams.toLocaleString(),
                label: 'Total Streams',
                subtext: 'Songs played throughout the year'
            },
            {
                number: summary.unique_artists.toLocaleString(),
                label: 'Unique Artists',
                subtext: 'Different creators in your rotation'
            },
            {
                number: summary.unique_tracks.toLocaleString(),
                label: 'Unique Tracks',
                subtext: 'Different songs discovered'
            },
            {
                number: `${summary.discovery_score}%`,
                label: 'Discovery Score',
                subtext: 'How often you try new artists'
            },
            {
                number: summary.max_daily_plays,
                label: 'Max Daily Plays',
                subtext: 'Your biggest listening day'
            }
        ];
        
        statsGrid.innerHTML = stats.map(stat => `
            <div class="stat-tile">
                <span class="number">${stat.number}</span>
                <div class="label">${stat.label}</div>
                <div class="subtext">${stat.subtext}</div>
            </div>
        `).join('');
    }

    populateArtists() {
        const artistsStrip = document.getElementById('artists-strip');
        if (!artistsStrip || !this.data?.top_artists) return;
        
        artistsStrip.innerHTML = this.data.top_artists.map(artist => `
            <div class="artist-card" data-artist-id="${artist.rank}" role="button" tabindex="0">
                <div class="artist-rank">${artist.rank}</div>
                <div class="artist-name">${artist.artist}</div>
                <div class="artist-stats">
                    <div class="artist-stat">
                        <span class="value">${artist.plays.toLocaleString()}</span>
                        <div class="label">Plays</div>
                    </div>
                    <div class="artist-stat">
                        <span class="value">${artist.minutes.toLocaleString()}</span>
                        <div class="label">Minutes</div>
                    </div>
                    <div class="artist-stat">
                        <span class="value">${artist.percent_total}%</span>
                        <div class="label">Of Total</div>
                    </div>
                </div>
                <div class="artist-sparkline">
                    <svg viewBox="0 0 100 40" class="sparkline-svg">
                        <path class="sparkline-path" d="${this.generateSparklinePath(artist.monthly)}" />
                    </svg>
                </div>
            </div>
        `).join('');
        
        // Add click handlers
        document.querySelectorAll('.artist-card').forEach(card => {
            card.addEventListener('click', () => this.openArtistModal(card.dataset.artistId));
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.openArtistModal(card.dataset.artistId);
                }
            });
        });
    }

    generateSparklinePath(data) {
        if (!data || data.length === 0) return '';
        
        const max = Math.max(...data);
        const points = data.map((value, index) => {
            const x = (index / (data.length - 1)) * 100;
            const y = 40 - (value / max) * 40;
            return `${x},${y}`;
        });
        
        return `M ${points.join(' L ')}`;
    }

    openArtistModal(artistId) {
        if (!this.modal || !this.modalContent) return;
        
        const artist = this.data.top_artists.find(a => a.rank == artistId);
        if (!artist) return;
        
        const maxPlays = Math.max(...artist.monthly);
        const monthlyBars = artist.monthly.map((plays, index) => {
            const height = (plays / maxPlays) * 100;
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return `
                <div class="month-bar" style="height: ${height}%" title="${monthNames[index]}: ${plays} plays">
                    <span class="bar-value">${plays}</span>
                </div>
            `;
        }).join('');
        
        this.modalContent.innerHTML = `
            <div class="artist-detail">
                <div class="detail-header">
                    <div class="detail-rank">${artist.rank}</div>
                    <div class="detail-info">
                        <h3 class="detail-name">${artist.artist}</h3>
                        <p>Your #${artist.rank} artist of 2025</p>
                    </div>
                </div>
                
                <div class="detail-stats">
                    <div class="detail-stat">
                        <span class="value">${artist.plays.toLocaleString()}</span>
                        <div class="label">Total Plays</div>
                    </div>
                    <div class="detail-stat">
                        <span class="value">${artist.minutes.toLocaleString()}</span>
                        <div class="label">Minutes Listened</div>
                    </div>
                    <div class="detail-stat">
                        <span class="value">${artist.percent_total}%</span>
                        <div class="label">Of Your Year</div>
                    </div>
                </div>
                
                <div class="monthly-chart">
                    <h4>Monthly Listening</h4>
                    <div class="monthly-bars">
                        ${monthlyBars}
                    </div>
                </div>
                
                <div class="top-tracks-list">
                    <h4>Top Tracks</h4>
                    ${artist.top_tracks.map(track => `
                        <div class="track-item">
                            <div class="track-info">
                                <div class="track-name">${track.track}</div>
                            </div>
                            <div class="track-plays">${track.plays} plays (${track.minutes}m)</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        this.modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        
        // Add CSS for monthly bars
        const style = document.createElement('style');
        style.textContent = `
            .monthly-bars {
                display: flex;
                align-items: end;
                gap: 4px;
                height: 120px;
                margin-top: 1rem;
            }
            .month-bar {
                flex: 1;
                background: var(--gradient-accent);
                border-radius: 4px 4px 0 0;
                position: relative;
                min-height: 10px;
                transition: height 1s ease;
            }
            .bar-value {
                position: absolute;
                top: -20px;
                left: 0;
                right: 0;
                text-align: center;
                font-size: 0.75rem;
                color: var(--color-text);
                opacity: 0;
                transition: opacity 0.3s ease;
            }
            .month-bar:hover .bar-value {
                opacity: 1;
            }
        `;
        this.modalContent.appendChild(style);
    }

    populateTracks() {
        const tracksList = document.getElementById('tracks-list');
        if (!tracksList || !this.data?.top_tracks) return;
        
        // Find max plays for bar scaling
        const maxPlays = Math.max(...this.data.top_tracks.map(track => track.plays));
        
        tracksList.innerHTML = this.data.top_tracks.map(track => `
            <div class="track-row">
                <div class="track-rank">${track.rank}</div>
                <div class="track-info-expanded">
                    <div class="track-title">${track.track}</div>
                    <div class="track-artist">${track.artist}</div>
                    <div class="track-fun-fact">Most played in ${track.peak_month}</div>
                </div>
                <div class="track-stats">
                    <div class="track-plays">${track.plays} plays</div>
                    <div class="track-bar">
                        <div class="track-bar-fill" 
                             style="width: ${(track.plays / maxPlays) * 100}%"
                             title="${track.plays} plays">
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    populateDuos() {
        const duoVisual = document.getElementById('duo-visual');
        const duoStats = document.querySelector('.duo-stats');
        
        if (!duoVisual || !duoStats || !this.data?.duos?.[0]) return;
        
        const duo = this.data.duos[0];
        const totalPlays = duo.breakdown[duo.artists[0]] + duo.breakdown[duo.artists[1]];
        
        // Calculate circle sizes based on play counts
        const maxSize = 200;
        const size1 = (duo.breakdown[duo.artists[0]] / totalPlays) * maxSize;
        const size2 = (duo.breakdown[duo.artists[1]] / totalPlays) * maxSize;
        
        duoVisual.innerHTML = `
            <div class="venn-container">
                <div class="venn-circle venn-circle-1" style="width: ${size1}px; height: ${size1}px;"></div>
                <div class="venn-circle venn-circle-2" style="width: ${size2}px; height: ${size2}px;"></div>
                <div class="venn-overlap">
                    <div class="venn-number">${duo.combined_plays.toLocaleString()}</div>
                    <div class="venn-label">Combined Plays</div>
                </div>
            </div>
            <div class="duo-labels">
                <div class="duo-label">
                    <div class="name">${duo.artists[0]}</div>
                    <div class="plays">${duo.breakdown[duo.artists[0]].toLocaleString()}</div>
                </div>
                <div class="duo-label">
                    <div class="name">${duo.artists[1]}</div>
                    <div class="plays">${duo.breakdown[duo.artists[1]].toLocaleString()}</div>
                </div>
            </div>
        `;
        
        duoStats.innerHTML = `
            <div class="duo-stat">
                <span class="value">${duo.combined_plays.toLocaleString()}</span>
                <div class="label">Combined Plays</div>
            </div>
            <div class="duo-stat">
                <span class="value">${duo.combined_minutes.toLocaleString()}</span>
                <div class="label">Minutes Together</div>
            </div>
            <div class="duo-stat">
                <span class="value">${duo.percent_total}%</span>
                <div class="label">Of Your 2025</div>
            </div>
        `;
    }

    populateDiversity() {
        const diversityGrid = document.querySelector('.diversity-grid');
        const discoveryChart = document.querySelector('.discovery-chart');
        
        if (!diversityGrid || !discoveryChart || !this.data?.summary || !this.data?.discovery) return;
        
        const { summary, discovery } = this.data;
        
        diversityGrid.innerHTML = `
            <div class="diversity-card">
                <span class="icon">🎵</span>
                <span class="metric">${summary.unique_artists.toLocaleString()}</span>
                <div class="description">Unique Artists Discovered</div>
            </div>
            <div class="diversity-card">
                <span class="icon">🎶</span>
                <span class="metric">${summary.unique_tracks.toLocaleString()}</span>
                <div class="description">Different Tracks Played</div>
            </div>
            <div class="diversity-card">
                <span class="icon">🔍</span>
                <span class="metric">${summary.discovery_score}%</span>
                <div class="description">Discovery Score</div>
            </div>
            <div class="diversity-card">
                <span class="icon">📊</span>
                <span class="metric">${discovery.genre_diversity}/10</span>
                <div class="description">Genre Diversity</div>
            </div>
        `;
        
        // Discovery chart
        const maxNewArtists = Math.max(...discovery.new_artists_per_quarter);
        const quarterBars = discovery.new_artists_per_quarter.map((count, index) => {
            const height = (count / maxNewArtists) * 100;
            return `
                <div class="quarter-bar" style="height: ${height}%">
                    <span class="quarter-value">${count}</span>
                    <div class="quarter-label">Q${index + 1}</div>
                </div>
            `;
        }).join('');
        
        discoveryChart.innerHTML = `
            <h3>New Artists Discovered</h3>
            <p>Your musical exploration throughout the year</p>
            <div class="quarterly-bars">
                ${quarterBars}
            </div>
        `;
    }

    populatePersonality() {
        const personalityCards = document.querySelector('.personality-cards');
        if (!personalityCards || !this.data?.personality) return;
        
        const { personality } = this.data;
        
        personalityCards.innerHTML = `
            <div class="personality-main">
                <div class="personality-badge">${personality.primary}</div>
                <p class="personality-description">${personality.description}</p>
            </div>
            <div class="traits-grid">
                ${personality.traits.map(trait => `
                    <div class="trait-card">
                        <div class="trait-name">${trait.trait}</div>
                        <div class="trait-score">
                            <svg class="trait-circle" viewBox="0 0 100 100">
                                <circle class="trait-circle-bg" cx="50" cy="50" r="45"/>
                                <circle class="trait-circle-progress" cx="50" cy="50" r="45"
                                        stroke-dasharray="283" 
                                        stroke-dashoffset="${283 - (283 * trait.score / 100)}"/>
                            </svg>
                            <div class="trait-percent">${trait.score}%</div>
                        </div>
                        <div class="trait-desc">${trait.description}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    initShare() {
        // Share buttons will be handled by share.js
        console.log('Share functionality ready to be initialized');
    }

    animateSection(sectionId) {
        if (this.reducedMotion) return;
        
        const section = document.getElementById(sectionId);
        if (!section) return;
        
        // Add entrance animation class
        section.classList.add('section-entering');
        
        // Remove after animation completes
        setTimeout(() => {
            section.classList.remove('section-entering');
        }, 1000);
    }

    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            const offsetTop = section.offsetTop - 80; // Account for fixed nav
            
            window.scrollTo({
                top: offsetTop,
                behavior: this.reducedMotion ? 'auto' : 'smooth'
            });
        }
    }

    showError(message) {
        // Simple error display
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ff6b6b;
            color: white;
            padding: 1rem 2rem;
            border-radius: 8px;
            z-index: 10000;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        `;
        errorDiv.textContent = message;
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }
}

// Additional utility functions
class WrappedUtils {
    static formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    static getMonthName(monthIndex) {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                       'July', 'August', 'September', 'October', 'November', 'December'];
        return months[monthIndex];
    }

    static getQuarterName(quarterIndex) {
        const quarters = ['First', 'Second', 'Third', 'Fourth'];
        return quarters[quarterIndex] + ' Quarter';
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.cycyWrappedApp = new CycyWrappedApp();
});

// Add some global CSS for section animations
const style = document.createElement('style');
style.textContent = `
    .section-entering .stat-tile,
    .section-entering .artist-card,
    .section-entering .track-row,
    .section-entering .diversity-card,
    .section-entering .trait-card {
        animation: slideUpFade 0.6s ease-out both;
    }
    
    .section-entering .stat-tile:nth-child(1) { animation-delay: 0.1s; }
    .section-entering .stat-tile:nth-child(2) { animation-delay: 0.2s; }
    .section-entering .stat-tile:nth-child(3) { animation-delay: 0.3s; }
    .section-entering .stat-tile:nth-child(4) { animation-delay: 0.4s; }
    .section-entering .stat-tile:nth-child(5) { animation-delay: 0.5s; }
    .section-entering .stat-tile:nth-child(6) { animation-delay: 0.6s; }
    
    @keyframes slideUpFade {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @media (prefers-reduced-motion: reduce) {
        .section-entering .stat-tile,
        .section-entering .artist-card,
        .section-entering .track-row,
        .section-entering .diversity-card,
        .section-entering .trait-card {
            animation: none;
            opacity: 1;
            transform: none;
        }
    }
`;
document.head.appendChild(style);