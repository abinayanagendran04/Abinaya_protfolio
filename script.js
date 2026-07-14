/* ==========================================================================
   PORTFOLIO INTERACTIVE LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. THEME & ACCENT MANAGEMENT ---
    const htmlElement = document.documentElement;
    const themeToggleBtn = document.getElementById('theme-toggle');
    const colorPickerTrigger = document.getElementById('color-picker-trigger');
    const colorDropdown = document.getElementById('color-dropdown');
    const colorDots = document.querySelectorAll('.color-dot');

    // Initialize Theme
    const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);

    // Initialize Accent Color
    const savedAccent = localStorage.getItem('portfolio-accent') || 'violet';
    htmlElement.setAttribute('data-accent', savedAccent);
    colorDots.forEach(dot => {
        if (dot.getAttribute('data-color') === savedAccent) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });

    // Theme Toggle Handler
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('portfolio-theme', newTheme);
        
        // Re-initialize particles with theme colors
        if (typeof initParticles === 'function') {
            initParticles();
        }
    });

    // Accent Color Picker Trigger Handler
    colorPickerTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        colorDropdown.classList.toggle('open');
    });

    // Close Dropdown on click outside
    document.addEventListener('click', (e) => {
        if (!colorPickerTrigger.contains(e.target) && !colorDropdown.contains(e.target)) {
            colorDropdown.classList.remove('open');
        }
    });

    // Accent Dots Click Handler
    colorDots.forEach(dot => {
        dot.addEventListener('click', () => {
            const selectedColor = dot.getAttribute('data-color');
            htmlElement.setAttribute('data-accent', selectedColor);
            localStorage.setItem('portfolio-accent', selectedColor);
            
            // Toggle active styling
            colorDots.forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
            
            // Close dropdown
            colorDropdown.classList.remove('open');
        });
    });


    // --- 2. MOBILE HAMBURGER MENU ---
    const hamburgerMenuBtn = document.getElementById('hamburger-menu');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    hamburgerMenuBtn.addEventListener('click', () => {
        hamburgerMenuBtn.classList.toggle('open');
        navMenu.classList.toggle('open');
    });

    // Close mobile menu on clicking any navigation link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburgerMenuBtn.classList.remove('open');
            navMenu.classList.remove('open');
        });
    });


    // --- 3. TYPING SUBTITLE EFFECT ---
    const typedTextSpan = document.getElementById('typed-text');
    const textArray = ["Web Applications", "Software Architectures", "Full-Stack Solutions", "Interactive Interfaces"];
    const typingSpeed = 100;
    const erasingSpeed = 50;
    const newTextDelay = 2000; // Delay between typing sequences
    let textArrayIndex = 0;
    let charIndex = 0;

    function type() {
        if (charIndex < textArray[textArrayIndex].length) {
            typedTextSpan.textContent += textArray[textArrayIndex].charAt(charIndex);
            charIndex++;
            setTimeout(type, typingSpeed);
        } else {
            setTimeout(erase, newTextDelay);
        }
    }

    function erase() {
        if (charIndex > 0) {
            typedTextSpan.textContent = textArray[textArrayIndex].substring(0, charIndex - 1);
            charIndex--;
            setTimeout(erase, erasingSpeed);
        } else {
            textArrayIndex++;
            if (textArrayIndex >= textArray.length) textArrayIndex = 0;
            setTimeout(type, typingSpeed + 500);
        }
    }

    // Start Typing Animation
    if (textArray.length) setTimeout(type, 1000);


    // --- 4. INTERSECTION OBSERVER FOR ACTIVE NAV LINKS & ANIMATIONS ---
    const sections = document.querySelectorAll('section');
    
    // Highlight Active Link on Scroll
    const navObserverOptions = {
        root: null,
        rootMargin: '-30% 0px -60% 0px', // Focus region in middle of viewport
        threshold: 0
    };

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });
            }
        });
    }, navObserverOptions);

    sections.forEach(section => {
        navObserver.observe(section);
    });

    // Animate Progress Bars in Skills Section when visible
    const skillsSection = document.getElementById('skills');
    const progressFills = document.querySelectorAll('.progress-bar-fill');

    const skillsObserverOptions = {
        root: null,
        threshold: 0.15
    };

    const skillsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                progressFills.forEach(fill => {
                    const width = fill.style.width;
                    fill.style.width = '0';
                    setTimeout(() => {
                        fill.style.width = width;
                    }, 100);
                });
                observer.unobserve(entry.target);
            }
        });
    }, skillsObserverOptions);

    if (skillsSection) {
        skillsObserver.observe(skillsSection);
    }


    // --- 5. INTERACTIVE PARTICLES CANVAS SYSTEM ---
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    
    let particlesArray = [];
    const connectionDistance = 110;
    const maxParticles = window.innerWidth < 768 ? 40 : 80;

    let mouse = {
        x: null,
        y: null,
        radius: 120
    };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    class Particle {
        constructor(x, y, directionX, directionY, size, color) {
            this.x = x;
            this.y = y;
            this.directionX = directionX;
            this.directionY = directionY;
            this.size = size;
            this.color = color;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        update() {
            // Collision detection with edges
            if (this.x > canvas.width || this.x < 0) {
                this.directionX = -this.directionX;
            }
            if (this.y > canvas.height || this.y < 0) {
                this.directionY = -this.directionY;
            }

            // Mouse interaction
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx*dx + dy*dy);
            if (distance < mouse.radius + this.size) {
                if (mouse.x < this.x && this.x < canvas.width - this.size * 10) {
                    this.x += 2;
                }
                if (mouse.x > this.x && this.x > this.size * 10) {
                    this.x -= 2;
                }
                if (mouse.y < this.y && this.y < canvas.height - this.size * 10) {
                    this.y += 2;
                }
                if (mouse.y > this.y && this.y > this.size * 10) {
                    this.y -= 2;
                }
            }

            // Move particle
            this.x += this.directionX;
            this.y += this.directionY;
            
            this.draw();
        }
    }

    function initParticles() {
        particlesArray = [];
        const isDark = htmlElement.getAttribute('data-theme') === 'dark';
        const particleColor = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)';

        for (let i = 0; i < maxParticles; i++) {
            let size = Math.random() * 2 + 1;
            let x = Math.random() * (canvas.width - size * 2) + size;
            let y = Math.random() * (canvas.height - size * 2) + size;
            let directionX = (Math.random() * 0.4) - 0.2;
            let directionY = (Math.random() * 0.4) - 0.2;
            
            particlesArray.push(new Particle(x, y, directionX, directionY, size, particleColor));
        }
    }

    function connect() {
        const isDark = htmlElement.getAttribute('data-theme') === 'dark';
        const lineColor = isDark ? 'rgba(255, 255, 255, ' : 'rgba(0, 0, 0, ';
        
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let dx = particlesArray[a].x - particlesArray[b].x;
                let dy = particlesArray[a].y - particlesArray[b].y;
                let distance = Math.sqrt(dx*dx + dy*dy);

                if (distance < connectionDistance) {
                    let alpha = (1 - (distance / connectionDistance)) * 0.15;
                    ctx.strokeStyle = lineColor + alpha + ')';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        requestAnimationFrame(animate);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
        }
        connect();
    }

    // Set canvas dimensions
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    }

    window.addEventListener('resize', resizeCanvas);
    
    // Initial particle setup
    resizeCanvas();
    animate();


    // --- 6. CONTACT FORM HANDLING ---
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');
    const submitBtn = document.getElementById('submit-btn');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Show sending state
            submitBtn.disabled = true;
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = 'Sending...';

            // Simulate form submission
            setTimeout(() => {
                formFeedback.textContent = 'Thank you! Your message has been sent successfully. I will get back to you shortly.';
                formFeedback.className = 'form-feedback success';
                
                // Clear form inputs
                contactForm.reset();
                
                // Restore button
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
                
                // Hide feedback after 5 seconds
                setTimeout(() => {
                    formFeedback.style.display = 'none';
                }, 5000);
            }, 1500);
        });
    }
});
