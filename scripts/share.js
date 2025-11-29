// Share Controller - MINUTES VERSION
class CycyWrappedShare {
    constructor(app) {
        this.app = app;
        this.shareTemplates = {};
        
        this.init();
    }

    init() {
        this.initShareTemplates();
        this.initShareButtons();
        this.initWebShare();
    }

    initShareTemplates() {
        const { summary, top_artists, top_tracks, duos, personality } = this.app.data;
        const topArtist = top_artists[0];
        const topTrack = top_tracks[0];
        const mainDuo = duos[0];

        // Convert minutes to display-friendly format
        const totalMinutes = summary.total_minutes.toLocaleString();
        const artistMinutes = topArtist.minutes.toLocaleString();
        const duoMinutes = mainDuo.combined_minutes.toLocaleString();
        const daysListened = (summary.total_minutes / 60 / 24).toFixed(1);

        this.shareTemplates = {
            // Hero section share
            hero: {
                linkedin: `🎵 My Personal Spotify Wrapped 2025

${totalMinutes} minutes of music • ${summary.total_streams.toLocaleString()} streams • ${summary.unique_artists.toLocaleString()} unique artists

Top Artist: ${topArtist.artist} (${topArtist.plays.toLocaleString()} plays)
Top Track: "${topTrack.track}" by ${topTrack.artist}

That's ${daysListened} days of non-stop music! 🎶

#SpotifyWrapped #Music #PersonalAnalytics`,
                
                twitter: `🎵 My 2025 Spotify Wrapped: ${totalMinutes} minutes, ${summary.total_streams.toLocaleString()} streams

Top Artist: ${topArtist.artist}
Top Track: "${topTrack.track}"

#SpotifyWrapped #Music`,
                
                instagram: `🎧 My 2025 in Music 🎧

${totalMinutes} minutes listened
${summary.total_streams.toLocaleString()} songs played  
${summary.unique_artists.toLocaleString()} artists discovered

Top Artist: ${topArtist.artist}
Top Track: "${topTrack.track}"

What does your music say about you? 👀

#SpotifyWrapped #MusicLover #PersonalWrapped`,
                
                tiktok: `My Spotify data just called me out... 😅

${totalMinutes} minutes of music
${topArtist.plays.toLocaleString()} plays of ${topArtist.artist}
And ${summary.unique_artists.toLocaleString()} other artists!

What would your stats say about you? 👇

#SpotifyWrapped #MusicTok #DataTok`
            },

            // Personality share
            personality: {
                linkedin: `🎭 My 2025 Music Personality: ${personality.primary}

"${personality.description}"

According to my Spotify data analysis:
• ${summary.total_minutes.toLocaleString()} minutes listened
• ${summary.unique_artists.toLocaleString()} unique artists  
• ${summary.discovery_score}% discovery score

What's your music personality? 🎵

#MusicPersonality #SpotifyWrapped #PersonalAnalytics`,
                
                twitter: `My 2025 music personality: ${personality.primary} 🎵

${summary.total_minutes.toLocaleString()} minutes • ${summary.unique_artists.toLocaleString()} artists

#SpotifyWrapped #Music`,
                
                instagram: `🎵 My Music Personality: ${personality.primary} 🎵

"${personality.description}"

${summary.total_minutes.toLocaleString()} minutes of music
${summary.unique_artists.toLocaleString()} different artists
${summary.discovery_score}% discovery score

What's your musical identity? 👇

#MusicPersonality #SpotifyWrapped #MusicAnalysis`,
                
                tiktok: `My Spotify data says I'm ${personality.primary.toLowerCase()}... and it's scarily accurate 😳

${personality.description}

Who else feels seen by their music stats? 🙋‍♀️

#MusicPersonality #SpotifyWrapped #Relatable`
            },

            // Guess game share
            'guess-game': (score, total) => ({
                linkedin: `🎮 I scored ${score}/${total} on the Artist Guessing Game!

How well do you know your Spotify Wrapped artists? Test your music knowledge with this interactive game built with data visualization and vanilla JavaScript.

#WebDevelopment #JavaScript #MusicGame #SpotifyWrapped`,
                
                twitter: `🎯 Scored ${score}/${total} on the Artist Guessing Game! 

How well do you know your music? 👀

#SpotifyWrapped #MusicGame`,
                
                instagram: `🎮 Game Time! 🎮

Just scored ${score}/${total} on the Artist Guessing Game! 

How well do you know your music taste? 🤔

Test your skills and share your score! 👇

#MusicGame #SpotifyWrapped #GuessTheArtist`,
                
                tiktok: `My music knowledge is ${score}/${total}... my Spotify data is judging me 😅

How well can YOU guess your top artists? 👀

#MusicGame #SpotifyWrapped #GuessChallenge`
            }),

            // Spin game share
            'spin-game': (result) => ({
                linkedin: `🎡 Spin the Year Result: ${result.title}

${result.value}

${result.description}

Exploring music insights through interactive data visualization. Built with HTML, CSS, and vanilla JavaScript.

#DataVisualization #WebDevelopment #MusicInsights #SpotifyWrapped`,
                
                twitter: `🎡 ${result.title}: ${result.value}

${result.description}

#SpotifyWrapped #MusicData`,
                
                instagram: `🎡 Spin the Year! 🎡

${result.title}
${result.value}

${result.description}

What insight will you discover? ✨

#SpinTheYear #SpotifyWrapped #MusicInsights`,
                
                tiktok: `I spun the wheel and my Spotify data said: "${result.value}"... called out by an algorithm again 😂

#SpotifyWrapped #MusicFacts #DataTok`
            }),

            // Custom insight shares
            'top-artist': {
                linkedin: `👑 My 2025 Music Champion: ${topArtist.artist}

${topArtist.plays.toLocaleString()} plays • ${artistMinutes} minutes • ${topArtist.percent_total}% of my year

Top tracks:
${topArtist.top_tracks.slice(0, 3).map(track => `• "${track.track}" (${track.plays} plays)`).join('\n')}

True artist loyalty! 🎵

#TopArtist #MusicTaste #SpotifyWrapped`,
                
                twitter: `👑 ${topArtist.artist} was my #1 artist with ${topArtist.plays.toLocaleString()} plays!

${artistMinutes} minutes • ${topArtist.percent_total}% of my 2025 music 🎵

#SpotifyWrapped #TopArtist`,
                
                instagram: `👑 Artist of the Year: ${topArtist.artist} 👑

${topArtist.plays.toLocaleString()} plays
${artistMinutes} minutes listened  
${topArtist.percent_total}% of my music

Top Tracks:
${topArtist.top_tracks.slice(0, 3).map(track => `🎵 ${track.track}`).join('\n')}

Who was your top artist? 👇

#TopArtist #SpotifyWrapped #MusicStats`
            },

            'memphis-duo': {
                linkedin: `🎵 Dynamic Duo: ${mainDuo.artists[0]} & ${mainDuo.artists[1]}

${mainDuo.combined_plays.toLocaleString()} combined plays • ${duoMinutes} minutes together • ${mainDuo.percent_total}% of my 2025

Breakdown:
• ${mainDuo.artists[0]}: ${mainDuo.breakdown[mainDuo.artists[0]].toLocaleString()} plays
• ${mainDuo.artists[1]}: ${mainDuo.breakdown[mainDuo.artists[1]].toLocaleString()} plays

The power of musical partnerships! 🤝

#MusicDuo #HipHop #SpotifyWrapped`,
                
                twitter: `🎵 ${mainDuo.artists[0]} & ${mainDuo.artists[1]}: ${mainDuo.combined_plays.toLocaleString()} plays together!

${duoMinutes} minutes • ${mainDuo.percent_total}% of my 2025 music 🎧

#MusicDuo #SpotifyWrapped`,
                
                instagram: `🤝 Musical Power Duo 🤝

${mainDuo.artists[0]} & ${mainDuo.artists[1]}

${mainDuo.combined_plays.toLocaleString()} plays together
${duoMinutes} minutes of collaboration  
${mainDuo.percent_total}% of my year

Some partnerships just hit different! 🎵

#MusicDuo #Collaboration #SpotifyWrapped`
            }
        };
    }

    // ... rest of the share.js file remains the same (modal, buttons, etc.)
    // Only the templates above were updated for minutes

    initShareButtons() {
        // Generic share buttons
        document.addEventListener('click', (e) => {
            const shareBtn = e.target.closest('.share-btn');
            if (!shareBtn) return;

            const shareType = shareBtn.dataset.shareType;
            if (!shareType) return;

            e.preventDefault();
            this.handleShare(shareType, shareBtn);
        });

        // Platform-specific share buttons (will be created in share modal)
        this.initShareModal();
    }

    initShareModal() {
        // Create share modal structure
        const modalHTML = `
            <div id="share-modal" class="modal" role="dialog" aria-labelledby="share-modal-title" aria-hidden="true">
                <div class="modal-content share-modal-content">
                    <button class="modal-close" aria-label="Close share dialog">×</button>
                    <h3 id="share-modal-title">Share Your Insight</h3>
                    <div class="share-options">
                        <button class="platform-share-btn" data-platform="linkedin" title="Share to LinkedIn">
                            <span class="platform-icon">💼</span>
                            <span>LinkedIn</span>
                        </button>
                        <button class="platform-share-btn" data-platform="twitter" title="Share to Twitter">
                            <span class="platform-icon">🐦</span>
                            <span>Twitter</span>
                        </button>
                        <button class="platform-share-btn" data-platform="instagram" title="Share to Instagram">
                            <span class="platform-icon">📷</span>
                            <span>Instagram</span>
                        </button>
                        <button class="platform-share-btn" data-platform="tiktok" title="Share to TikTok">
                            <span class="platform-icon">🎵</span>
                            <span>TikTok</span>
                        </button>
                        <button class="platform-share-btn" data-platform="copy" title="Copy to clipboard">
                            <span class="platform-icon">📋</span>
                            <span>Copy Text</span>
                        </button>
                    </div>
                    <div class="share-preview">
                        <div class="preview-content" id="share-preview-content"></div>
                        <button class="copy-preview-btn" id="copy-preview-btn">
                            Copy Preview Text
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Add modal to DOM if not exists
        if (!document.getElementById('share-modal')) {
            document.body.insertAdjacentHTML('beforeend', modalHTML);
            this.setupShareModal();
        }
    }

    setupShareModal() {
        const modal = document.getElementById('share-modal');
        const closeBtn = modal.querySelector('.modal-close');
        const copyPreviewBtn = document.getElementById('copy-preview-btn');

        // Close modal
        closeBtn.addEventListener('click', () => this.closeShareModal());
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeShareModal();
        });

        // Copy preview text
        copyPreviewBtn.addEventListener('click', () => {
            const previewContent = document.getElementById('share-preview-content');
            this.copyToClipboard(previewContent.textContent);
        });

        // Platform share buttons
        modal.querySelectorAll('.platform-share-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const platform = btn.dataset.platform;
                const currentShareType = modal.dataset.currentShareType;
                const customData = modal.dataset.customData ? 
                    JSON.parse(modal.dataset.customData) : null;

                this.shareToPlatform(platform, currentShareType, customData);
            });
        });
    }

    handleShare(shareType, element) {
        // Check for custom data (like game scores)
        const customData = element.dataset.shareData ? 
            JSON.parse(element.dataset.shareData) : null;

        // Use Web Share API if available and appropriate
        if (this.shouldUseWebShare() && !customData) {
            this.webShare(shareType);
            return;
        }

        // Otherwise show platform selection modal
        this.showShareModal(shareType, customData);
    }

    showShareModal(shareType, customData = null) {
        const modal = document.getElementById('share-modal');
        const previewContent = document.getElementById('share-preview-content');

        // Store current share context
        modal.dataset.currentShareType = shareType;
        if (customData) {
            modal.dataset.customData = JSON.stringify(customData);
        } else {
            delete modal.dataset.customData;
        }

        // Get preview text
        const previewText = this.getShareText(shareType, 'linkedin', customData);
        previewContent.textContent = previewText;

        // Show modal
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    closeShareModal() {
        const modal = document.getElementById('share-modal');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = 'auto';
    }

    shareToPlatform(platform, shareType, customData = null) {
        const text = this.getShareText(shareType, platform, customData);
        
        switch (platform) {
            case 'copy':
                this.copyToClipboard(text);
                break;
                
            case 'twitter':
                this.shareToTwitter(text);
                break;
                
            case 'linkedin':
                this.shareToLinkedIn(text);
                break;
                
            case 'instagram':
            case 'tiktok':
                // For IG and TikTok, we copy formatted text since direct sharing isn't possible
                this.copyToClipboard(text, `${platform.toUpperCase()} text copied!`);
                break;
        }

        this.closeShareModal();
    }

    getShareText(shareType, platform, customData = null) {
        let template;
        
        if (typeof this.shareTemplates[shareType] === 'function') {
            template = this.shareTemplates[shareType](customData);
        } else {
            template = this.shareTemplates[shareType];
        }

        if (!template) {
            console.warn(`No share template found for: ${shareType}`);
            return this.getShareText('hero', platform);
        }

        return template[platform] || template.linkedin || 'Check out my Spotify Wrapped insights!';
    }

    // Platform-specific sharing methods
    shareToTwitter(text) {
        const url = window.location.href;
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        this.openShareWindow(twitterUrl, 'twitter-share');
    }

    shareToLinkedIn(text) {
        const url = window.location.href;
        const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&summary=${encodeURIComponent(text)}`;
        this.openShareWindow(linkedinUrl, 'linkedin-share');
    }

    openShareWindow(url, name) {
        const width = 600;
        const height = 400;
        const left = (window.innerWidth - width) / 2;
        const top = (window.innerHeight - height) / 2;
        
        window.open(url, name, `width=${width},height=${height},left=${left},top=${top}`);
    }

    // Web Share API
    initWebShare() {
        // Check if Web Share API is supported
        this.webShareSupported = navigator.share && navigator.canShare;
    }

    shouldUseWebShare() {
        return this.webShareSupported && !this.app.reducedMotion;
    }

    async webShare(shareType) {
        try {
            const text = this.getShareText(shareType, 'linkedin');
            const url = window.location.href;
            
            await navigator.share({
                title: 'My Spotify Wrapped 2025',
                text: text,
                url: url,
            });
            
            console.log('Share successful');
        } catch (error) {
            if (error.name !== 'AbortError') {
                // Fallback to modal if Web Share fails
                this.showShareModal(shareType);
            }
        }
    }

    // Utility methods
    async copyToClipboard(text, successMessage = 'Copied to clipboard! 📋') {
        try {
            await navigator.clipboard.writeText(text);
            this.showToast(successMessage);
        } catch (error) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast(successMessage);
        }
    }

    showToast(message) {
        // Remove existing toast
        const existingToast = document.querySelector('.share-toast');
        if (existingToast) {
            existingToast.remove();
        }

        // Create new toast
        const toast = document.createElement('div');
        toast.className = 'share-toast';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--color-secondary);
            color: var(--color-primary);
            padding: 12px 24px;
            border-radius: 25px;
            font-weight: var(--font-weight-bold);
            z-index: 10000;
            box-shadow: var(--shadow-lg);
            animation: toastSlideUp 0.3s ease;
        `;

        document.body.appendChild(toast);

        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'toastSlideDown 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Method to update share data dynamically (for games)
    updateShareData(shareType, data) {
        if (typeof this.shareTemplates[shareType] === 'function') {
            // Template is already a function, no need to update
            return;
        }
        
        // For static templates, we can extend or override
        this.shareTemplates[shareType] = {
            ...this.shareTemplates[shareType],
            ...data
        };
    }

    // Quick share method for other components
    shareText(text) {
        if (this.shouldUseWebShare()) {
            navigator.share({
                title: 'Spotify Wrapped Insight',
                text: text,
                url: window.location.href
            }).catch(() => {
                this.copyToClipboard(text);
            });
        } else {
            this.copyToClipboard(text);
        }
    }
}

// Initialize share system when app is ready
function initializeShare(app) {
    if (app.initialized) {
        window.wrappedShare = new CycyWrappedShare(app);
    } else {
        const checkApp = setInterval(() => {
            if (app.initialized) {
                clearInterval(checkApp);
                window.wrappedShare = new CycyWrappedShare(app);
            }
        }, 100);
    }
}

// Export for global access
window.CycyWrappedShare = CycyWrappedShare;
window.initializeShare = initializeShare;