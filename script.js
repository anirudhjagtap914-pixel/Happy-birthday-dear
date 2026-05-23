/**
 * Birthday Wishing Website - Interactivity & Audio Synthesis
 * Precise Age Counter: Birthdate May 24, 2004
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const giftStage = document.getElementById('gift-stage');
    const wishStage = document.getElementById('wish-stage');
    const giftBox = document.getElementById('gift-box');
    const scrollStage = document.getElementById('scroll-stage');
    const parchmentScroll = document.getElementById('parchment-scroll');
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');

    // Setup Canvas Dimensions
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Birthdate Config: May 24, 2004 at 00:00:00
    const birthDate = new Date(2004, 4, 24, 0, 0, 0); // 4 = May in JS Date

    // Audio Context (Synthesized Sounds)
    let audioCtx = null;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    /**
     * Synthesizes a magical chime and sparkle arpeggio
     * Uses multiple sine/triangle oscillators to play golden notes instantly
     */
    function playChimeSound() {
        initAudio();
        if (!audioCtx) return;
        
        const now = audioCtx.currentTime;
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; // C4, E4, G4, C5, E5, G5, C6, E6, G6 (Ascending arpeggio)
        
        notes.forEach((freq, index) => {
            const timeOffset = index * 0.08;
            
            // Oscillator 1: Main chime tone
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = index % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now + timeOffset);
            
            // Vibrato / Sparkle frequency modulation
            if (index > 4) {
                const fmOsc = audioCtx.createOscillator();
                const fmGain = audioCtx.createGain();
                fmOsc.frequency.value = 15; // 15 Hz vibrato
                fmGain.gain.value = 8; // frequency dev
                fmOsc.connect(fmGain);
                fmGain.connect(osc.frequency);
                fmOsc.start(now + timeOffset);
                fmOsc.stop(now + timeOffset + 1.5);
            }

            gainNode.gain.setValueAtTime(0, now + timeOffset);
            gainNode.gain.linearRampToValueAtTime(0.35, now + timeOffset + 0.03); // Instant attack
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + timeOffset + 1.2); // Smooth decay
            
            // Biquad Filter to make it warmer
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 3500;
            
            osc.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start(now + timeOffset);
            osc.stop(now + timeOffset + 1.3);
        });

        // Add a low warm chord backing
        const baseNotes = [130.81, 196.00, 329.63]; // C3, G3, E4
        baseNotes.forEach(freq => {
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.15, now + 0.5);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + 2.6);
        });
    }

    /**
     * Synthesizes a vintage parchment roll rustle sound using Bandpass filtered noise
     */
    function playScrollSound() {
        initAudio();
        if (!audioCtx) return;

        const now = audioCtx.currentTime;
        const bufferSize = audioCtx.sampleRate * 1.5; // 1.5 seconds buffer
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        
        // Fill buffer with White Noise
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noiseNode = audioCtx.createBufferSource();
        noiseNode.buffer = buffer;

        // Bandpass filter to model soft paper friction
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 2.5;
        
        // Sweep frequency down to mimic unrolling slowing down
        filter.frequency.setValueAtTime(2500, now);
        filter.frequency.exponentialRampToValueAtTime(700, now + 1.2);

        // Dynamic volume envelope
        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.2, now + 0.15); // Quick rise
        gainNode.gain.linearRampToValueAtTime(0.1, now + 0.6);  // Slight dip
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 1.4); // Fade

        noiseNode.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        noiseNode.start(now);
        noiseNode.stop(now + 1.5);
    }

    // ==========================================================================
    // Particle physics engine (Confetti and Celebration Eruption)
    // ==========================================================================
    const particles = [];
    const colors = [
        '#f1c40f', // Shiny Gold
        '#f39c12', // Warm Orange-Gold
        '#e74c3c', // Red Rose
        '#9b59b6', // Deep Purple
        '#e84393', // Vibrant Pink
        '#00cec9', // Bright Teal
        '#ffe066'  // Pale Gold
    ];

    class ConfettiParticle {
        constructor(x, y, isSparkler = false) {
            this.x = x;
            this.y = y;
            this.isSparkler = isSparkler;
            
            // Speed and Angle
            const angle = Math.random() * Math.PI * 2;
            const velocity = isSparkler 
                ? (Math.random() * 4 + 1) 
                : (Math.random() * 15 + 8); // Fast pop upwards initially

            this.vx = Math.cos(angle) * velocity;
            // Bias vertical velocity upwards on birth
            this.vy = Math.sin(angle) * velocity - (isSparkler ? 0 : 5);

            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.size = isSparkler ? Math.random() * 3 + 1 : Math.random() * 8 + 6;
            this.width = this.size;
            this.height = isSparkler ? this.size : this.size * (Math.random() * 0.4 + 0.8);
            
            this.rotation = Math.random() * 360;
            this.rotationSpeed = (Math.random() * 8 - 4) * 2;
            this.gravity = isSparkler ? 0.05 : 0.25;
            this.friction = 0.98;
            this.opacity = 1;
            this.decay = isSparkler ? (Math.random() * 0.015 + 0.01) : (Math.random() * 0.008 + 0.005);
            this.shape = isSparkler ? 'circle' : ['rect', 'circle', 'ribbon'][Math.floor(Math.random() * 3)];
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += this.gravity;
            this.vx *= this.friction;
            this.vy *= this.friction;
            
            this.rotation += this.rotationSpeed;
            this.opacity -= this.decay;
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.translate(this.x, this.y);
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.fillStyle = this.color;
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1;

            if (this.shape === 'circle') {
                ctx.beginPath();
                ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
                ctx.fill();
            } else if (this.shape === 'rect') {
                ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
            } else if (this.shape === 'ribbon') {
                // Draw a curvy ribbon line
                ctx.beginPath();
                ctx.moveTo(-this.width, -this.height);
                ctx.quadraticCurveTo(0, -this.height * 2, this.width, -this.height);
                ctx.quadraticCurveTo(0, 0, -this.width, this.height);
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    // Main particle looping
    let animationFrameId = null;
    let isSpawningAmbient = false;

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Ambient sparks generator when wishes stage is active
        if (isSpawningAmbient && Math.random() < 0.12) {
            // Spawn sparklers from bottom of the screen or random spots
            particles.push(new ConfettiParticle(
                Math.random() * canvas.width, 
                canvas.height + 10, 
                true
            ));
        }

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.update();
            p.draw();

            if (p.opacity <= 0 || p.y > canvas.height + 50) {
                particles.splice(i, 1);
            }
        }

        animationFrameId = requestAnimationFrame(animateParticles);
    }

    function triggerBirthdayBash() {
        // Find center position of the gift box
        const rect = giftBox.getBoundingClientRect();
        const originX = rect.left + rect.width / 2;
        const originY = rect.top + rect.height / 2;

        // Pop 180 confetti shapes
        for (let i = 0; i < 180; i++) {
            particles.push(new ConfettiParticle(originX, originY, false));
        }

        // Start particle loop if not already running
        if (!animationFrameId) {
            animateParticles();
        }

        // Keep ambient floating glow sparks active hereafter
        isSpawningAmbient = true;
    }

    // ==========================================================================
    // Real-Time Age Calculator
    // ==========================================================================
    function updateAgeCounter() {
        const now = new Date();
        
        let years = now.getFullYear() - birthDate.getFullYear();
        let months = now.getMonth() - birthDate.getMonth();
        let days = now.getDate() - birthDate.getDate();
        
        // Handle negative days by adjusting months and borrowing days from previous month
        if (days < 0) {
            months--;
            const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
            days += prevMonth.getDate();
        }
        
        // Handle negative months by adjusting years
        if (months < 0) {
            years--;
            months += 12;
        }
        
        // Hourly, minutes, and seconds differences
        let hours = now.getHours() - birthDate.getHours();
        let minutes = now.getMinutes() - birthDate.getMinutes();
        let seconds = now.getSeconds() - birthDate.getSeconds();
        
        if (seconds < 0) {
            minutes--;
            seconds += 60;
        }
        if (minutes < 0) {
            hours--;
            minutes += 60;
        }
        if (hours < 0) {
            days--;
            hours += 24;
            
            // Double check if days went negative after borrow
            if (days < 0) {
                months--;
                const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
                days += prevMonth.getDate();
                if (months < 0) {
                    years--;
                    months += 12;
                }
            }
        }

        // Render values in DOM
        document.getElementById('years-count').textContent = String(years).padStart(2, '0');
        document.getElementById('months-count').textContent = String(months).padStart(2, '0');
        document.getElementById('days-count').textContent = String(days).padStart(2, '0');
        document.getElementById('hours-count').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes-count').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds-count').textContent = String(seconds).padStart(2, '0');
    }

    // Start running calculation smoothly
    let ageTimer = null;
    function startAgeCounting() {
        updateAgeCounter();
        ageTimer = setInterval(updateAgeCounter, 1000);
    }

    // ==========================================================================
    // Interactive Event Listeners
    // ==========================================================================

    // Gift click handler
    giftBox.addEventListener('click', () => {
        if (giftBox.classList.contains('opened')) return;
        
        // 1. Play synthesized bell sound
        playChimeSound();

        // 2. Play CSS ribbon split and box collapse animations
        giftBox.classList.add('opened');

        // 3. Erupt screen with confetti particles
        setTimeout(triggerBirthdayBash, 150);

        // 4. Transition stages: Hide box stage, fade-in counter & scroll stages
        setTimeout(() => {
            giftStage.classList.remove('active');
            
            // Wait for fade-out transition, then switch displays
            setTimeout(() => {
                giftStage.style.display = 'none';
                wishStage.style.display = 'flex';
                scrollStage.style.display = 'flex';
                
                // Trigger layout reflow for animation, then apply active opacity
                setTimeout(() => {
                    wishStage.classList.add('active');
                    scrollStage.classList.add('active');
                    startAgeCounting();
                    startCarousel();
                    startSpawningBalloons();
                }, 50);
            }, 800);
        }, 150);
    });

    // Parchment Scroll Click handler
    parchmentScroll.addEventListener('click', (e) => {
        // Toggle open/closed state
        if (parchmentScroll.classList.contains('scroll-closed')) {
            parchmentScroll.classList.remove('scroll-closed');
            parchmentScroll.classList.add('scroll-open');
            
            // Play papery unrolling sound
            playScrollSound();

            // Spawn secondary celebration explosion around scroll area
            const scrollRect = parchmentScroll.getBoundingClientRect();
            const originX = scrollRect.left + scrollRect.width / 2;
            const originY = scrollRect.top + 40; // Erupt from top roller area
            for (let i = 0; i < 45; i++) {
                particles.push(new ConfettiParticle(originX, originY, false));
            }

            // Smooth scroll down to fit expanded text
            setTimeout(() => {
                parchmentScroll.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                // Reveal separate MCQ card container
                const mcqCardContainer = document.getElementById('mcq-card-container');
                if (mcqCardContainer) {
                    mcqCardContainer.classList.add('visible');
                }
            }, 600);
        }
    });

    // Enable opening via keyboard enter/space keys
    parchmentScroll.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            parchmentScroll.click();
        }
    });

    // ==========================================================================
    // Photo Carousel Logic
    // ==========================================================================
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    let currentSlide = 0;
    let slideTimer = null;
    const slideDuration = 3000; // 3 seconds

    function showSlide(index) {
        if (index >= slides.length) {
            index = 0;
        } else if (index < 0) {
            index = slides.length - 1;
        }

        slides[currentSlide].classList.remove('active');
        dots[currentSlide].classList.remove('active');

        currentSlide = index;
        
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }

    function nextSlide() {
        showSlide(currentSlide + 1);
    }

    function prevSlide() {
        showSlide(currentSlide - 1);
    }

    function startCarousel() {
        if (!slideTimer && slides.length > 0) {
            slideTimer = setInterval(nextSlide, slideDuration);
        }
    }

    function stopCarousel() {
        if (slideTimer) {
            clearInterval(slideTimer);
            slideTimer = null;
        }
    }

    function resetCarouselTimer() {
        stopCarousel();
        startCarousel();
    }

    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetCarouselTimer();
        });

        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetCarouselTimer();
        });
    }

    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            showSlide(idx);
            resetCarouselTimer();
        });
    });

    // ==========================================================================
    // MCQ Guessing Logic
    // ==========================================================================
    const mcqOptions = document.querySelectorAll('.mcq-option');
    const mcqFeedback = document.getElementById('mcq-feedback');
    let mcqAttempts = 0;

    /**
     * Synthesizes a soft error buzz sound
     */
    function playErrorSound() {
        initAudio();
        if (!audioCtx) return;
        
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.linearRampToValueAtTime(100, now + 0.15);
        
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.12, now + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;
        
        osc.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start(now);
        osc.stop(now + 0.2);
    }

    /**
     * Synthesizes a success/surprise chime sweep
     */
    function playSurpriseSound() {
        initAudio();
        if (!audioCtx) return;
        
        const now = audioCtx.currentTime;
        const notes = [392.00, 493.88, 587.33, 783.99, 987.77, 1174.66, 1567.98]; // G4, B4, D5, G5, B5, D6, G6
        
        notes.forEach((freq, index) => {
            const timeOffset = index * 0.06;
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + timeOffset);
            
            gainNode.gain.setValueAtTime(0, now + timeOffset);
            gainNode.gain.linearRampToValueAtTime(0.2, now + timeOffset + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + timeOffset + 0.6);
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start(now + timeOffset);
            osc.stop(now + timeOffset + 0.7);
        });
    }

    mcqOptions.forEach(button => {
        button.addEventListener('click', (e) => {
            if (mcqAttempts >= 2) return; // Prevent extra clicks after final reveal

            const chosenOption = button.getAttribute('data-option');
            mcqAttempts++;

            // Visual feedback on the button
            button.classList.add('wrong-attempt');

            if (mcqAttempts === 1) {
                // First wrong attempt feedback
                playErrorSound();
                let msg = "";
                if (chosenOption === "Kurta") msg = "Kurta? Acha hai but galat jawab! 🧥❌ Try again!";
                else if (chosenOption === "Bangles") msg = "Bangles? No, no! Khubsurat hai but wrong! 📿❌ Try again!";
                else if (chosenOption === "Makeup") msg = "Makeup? Nice try, but not this time! 💄❌ Try again!";
                
                mcqFeedback.textContent = msg;
            } else if (mcqAttempts === 2) {
                // Second wrong attempt - Reveal final message
                mcqFeedback.classList.add('final-reveal');
                mcqFeedback.innerHTML = "So sorry madam , thoda wait kare Wednesday taak ,  You will be suprised. 🎁✨🤫";
                
                // Disable all options
                mcqOptions.forEach(opt => {
                    opt.disabled = true;
                    opt.style.pointerEvents = 'none';
                    if (!opt.classList.contains('wrong-attempt')) {
                        opt.style.opacity = 0.5;
                    }
                });

                // Synthesize a magical surprise reveal sound cascade
                playSurpriseSound();

                // Trigger confetti splash from center of MCQ card
                const card = document.getElementById('mcq-card-container');
                if (card) {
                    const rect = card.getBoundingClientRect();
                    const originX = rect.left + rect.width / 2;
                    const originY = rect.top + rect.height / 2;
                    for (let i = 0; i < 65; i++) {
                        particles.push(new ConfettiParticle(originX, originY, false));
                    }
                }
            }
        });
    });

    // ==========================================================================
    // Interactive Pop-able Balloons Logic
    // ==========================================================================
    const balloonContainer = document.getElementById('balloon-container');
    let balloonTimer = null;

    /**
     * Synthesizes a realistic balloon pop sound
     */
    function playBalloonPopSound() {
        initAudio();
        if (!audioCtx) return;

        const now = audioCtx.currentTime;

        // 1. Noise burst for the rubber tear
        const bufferSize = audioCtx.sampleRate * 0.05; // 0.05 seconds
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noiseNode = audioCtx.createBufferSource();
        noiseNode.buffer = buffer;

        const noiseFilter = audioCtx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.Q.value = 4.0;
        noiseFilter.frequency.setValueAtTime(1000, now);

        const noiseGain = audioCtx.createGain();
        noiseGain.gain.setValueAtTime(0, now);
        noiseGain.gain.linearRampToValueAtTime(0.25, now + 0.005);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

        noiseNode.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(audioCtx.destination);

        // 2. Low-frequency thud for the air expansion
        const thudOsc = audioCtx.createOscillator();
        const thudGain = audioCtx.createGain();
        
        thudOsc.type = 'triangle';
        thudOsc.frequency.setValueAtTime(100, now);
        thudOsc.frequency.exponentialRampToValueAtTime(40, now + 0.08);

        thudGain.gain.setValueAtTime(0, now);
        thudGain.gain.linearRampToValueAtTime(0.4, now + 0.01);
        thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

        thudOsc.connect(thudGain);
        thudGain.connect(audioCtx.destination);

        noiseNode.start(now);
        thudOsc.start(now);
        thudOsc.stop(now + 0.1);
    }

    function spawnBalloon() {
        if (!balloonContainer) return;

        const balloon = document.createElement('div');
        balloon.className = 'balloon';

        // Random horizontal position (avoid edges)
        const leftPercent = Math.random() * 80 + 10;
        balloon.style.left = `${leftPercent}%`;

        // Random vibrant pastel color
        const hue = Math.random() * 360;
        balloon.style.backgroundColor = `hsla(${hue}, 80%, 65%, 0.75)`;
        balloon.style.color = `hsla(${hue}, 80%, 30%, 0.9)`;

        // Random animation speed (7 to 12 seconds)
        const duration = Math.random() * 5 + 7;
        balloon.style.animationDuration = `${duration}s`;

        // Handle Click / Pop
        balloon.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent triggering background clicks

            // Play Pop Sound
            playBalloonPopSound();

            // Spawn confetti splash at balloon coordinates
            const rect = balloon.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            
            // Pop 15-20 particles
            for (let i = 0; i < 20; i++) {
                particles.push(new ConfettiParticle(x, y, true)); // creates mini sparklers
            }

            // Remove balloon immediately
            balloon.remove();
        });

        // Clean up when animation ends
        balloon.addEventListener('animationend', () => {
            balloon.remove();
        });

        balloonContainer.appendChild(balloon);
    }

    function startSpawningBalloons() {
        // Spawn first balloon immediately
        spawnBalloon();
        // Spawn another every 3.5 seconds
        if (!balloonTimer) {
            balloonTimer = setInterval(spawnBalloon, 3500);
        }
    }
});
