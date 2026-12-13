/**
 * Shafiur Rahman Shafim - Portfolio Logic
 * Hybrid Wikipedia-Cyberpunk Theme
 */

document.addEventListener('DOMContentLoaded', () => {
    initScrollProgress();
    initTypewriter();
    initParticles();
    initCustomCursor();
    initScrollReveal();
    initProjectFilters();
    initSkillsFilter();
    initContactForm();
    initWikiContents();
    initFooterTime();
    
    // New Feature Initializers
    initRadarChart();
    initDykWidget();
    initCitationModal();
    initCliTerminal();
    initProjectVideoPreviews();
    initAchievementsCarousel();
    initBioGallery();
    initCertificatesLightbox();
    initCertificatesFilter();
    initBadgesFilter();
    initProjectVideoButtons();
    initVideoSection();
    initMemoriesGallery();
    initMobileMenu();
    initCrewLightbox();
});

/* ==========================================================================
   Scroll Progress Indicator
   ========================================================================== */
function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress');
    window.addEventListener('scroll', () => {
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
        progressBar.style.width = scrolled + '%';
    });
}

/* ==========================================================================
   Typewriter Effect
   ========================================================================== */
function initTypewriter() {
    const element = document.getElementById('typewriter');
    const titles = [
        "Software Engineering Student",
        "AI Enthusiast & Developer",
        "Cybersecurity Learner",
        "Student Leader"
    ];
    
    let titleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let delay = 100;

    function type() {
        const currentTitle = titles[titleIndex];
        
        if (isDeleting) {
            element.textContent = currentTitle.substring(0, charIndex - 1);
            charIndex--;
            delay = 50; // faster deletion
        } else {
            element.textContent = currentTitle.substring(0, charIndex + 1);
            charIndex++;
            delay = 120; // typing speed
        }

        // Handle title completion
        if (!isDeleting && charIndex === currentTitle.length) {
            delay = 2000; // Pause at full title
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            titleIndex = (titleIndex + 1) % titles.length;
            delay = 500; // Pause before typing next
        }

        setTimeout(type, delay);
    }

    type();
}

/* ==========================================================================
   Canvas Particles Animation
   ========================================================================== */
function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    
    // Scale canvas to cover the whole window
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        // Limit canvas particle area height to avoid performance loss on long pages
        canvas.height = Math.min(window.innerHeight * 1.5, document.documentElement.scrollHeight);
    }
    
    window.addEventListener('resize', () => {
        resizeCanvas();
        initParticleList();
    });
    
    resizeCanvas();

    // Responsive particle count
    const isMobile = window.innerWidth < 768;
    const maxParticles = isMobile ? 25 : 65;
    const connectionDistance = 110;

    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 2 + 1;
            this.speedX = (Math.random() - 0.5) * 0.6;
            this.speedY = (Math.random() - 0.5) * 0.6;
            this.color = Math.random() > 0.5 ? 'rgba(0, 240, 255, 0.4)' : 'rgba(171, 38, 255, 0.4)';
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Bounce on boundaries
            if (this.x < 0 || this.x > canvas.width) this.speedX = -this.speedX;
            if (this.y < 0 || this.y > canvas.height) this.speedY = -this.speedY;
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticleList() {
        particlesArray = [];
        for (let i = 0; i < maxParticles; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            particlesArray.push(new Particle(x, y));
        }
    }

    function connectParticles() {
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a + 1; b < particlesArray.length; b++) {
                const dx = particlesArray[a].x - particlesArray[b].x;
                const dy = particlesArray[a].y - particlesArray[b].y;
                const distance = Math.hypot(dx, dy);

                if (distance < connectionDistance) {
                    const opacity = 1 - (distance / connectionDistance);
                    // Connection line color blends cyber cyan and purple
                    ctx.strokeStyle = `rgba(0, 240, 255, ${opacity * 0.15})`;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
        }
        
        connectParticles();
        requestAnimationFrame(animate);
    }

    initParticleList();
    animate();
}

/* ==========================================================================
   Custom Cursor Glow
   ========================================================================== */
function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;

    let posX = 0, posY = 0;
    let mouseX = 0, mouseY = 0;

    // Track real mouse coordinates
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Animate glow cursor position with lag using lerp for buttery smooth physics
    function updateGlowPosition() {
        posX += (mouseX - posX) * 0.1;
        posY += (mouseY - posY) * 0.1;

        cursor.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
        requestAnimationFrame(updateGlowPosition);
    }

    updateGlowPosition();
}

/* ==========================================================================
   Scroll Reveal Animation (Intersection Observer)
   ========================================================================== */
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal-element');
    
    const observerOptions = {
        root: null, // viewport
        threshold: 0.02, // triggers when 2% is visible
        rootMargin: "0px 0px -50px 0px" // triggers slightly before screen entry
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                // Optional: Stop observing once revealed
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    revealElements.forEach(el => observer.observe(el));
}

/* ==========================================================================
   Project Grid Filtering
   ========================================================================== */
function initProjectFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active classes
            filterButtons.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const cardCategories = card.getAttribute('data-categories').split(' ');

                // Standard fade-out, toggle display, fade-in transition logic
                if (filterValue === 'all' || cardCategories.includes(filterValue)) {
                    card.style.display = 'flex';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

/* ==========================================================================
   Contact Form Validation & Processing
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('form-name');
    const emailInput = document.getElementById('form-email');
    const messageInput = document.getElementById('form-message');

    // Live validation listener on blur
    nameInput.addEventListener('blur', () => validateField(nameInput, nameInput.value.trim().length >= 2));
    emailInput.addEventListener('blur', () => validateField(emailInput, validateEmailString(emailInput.value.trim())));
    messageInput.addEventListener('blur', () => validateField(messageInput, messageInput.value.trim().length >= 10));

    function validateField(element, condition) {
        const group = element.closest('.form-group');
        if (condition) {
            group.classList.remove('invalid');
            return true;
        } else {
            group.classList.add('invalid');
            return false;
        }
    }

    function validateEmailString(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Run full evaluation
        const nameVal = nameInput.value.trim();
        const emailVal = emailInput.value.trim();
        const messageVal = messageInput.value.trim();

        const isNameValid = validateField(nameInput, nameVal.length >= 2);
        const isEmailValid = validateField(emailInput, validateEmailString(emailVal));
        const isMessageValid = validateField(messageInput, messageVal.length >= 10);

        if (isNameValid && isEmailValid && isMessageValid) {
            // Formulate subject & body payloads
            const mailtoAddress = 'shafiurrahman067@gmail.com';
            const subject = encodeURIComponent(`Secure Portfolio Uplink - ${nameVal}`);
            const body = encodeURIComponent(
                `System Transmission from:\n` +
                `Name: ${nameVal}\n` +
                `Email: ${emailVal}\n\n` +
                `Transmission Content:\n${messageVal}\n\n` +
                `--- System End Metadata ---`
            );

            // Execute client-side window mail redirection
            window.location.href = `mailto:${mailtoAddress}?subject=${subject}&body=${body}`;
            
            // Clear form after success
            form.reset();
            // Clear visual validation statuses
            document.querySelectorAll('.form-group').forEach(group => group.classList.remove('invalid'));
        }
    });
}

/* ==========================================================================
   Wikipedia Interactive Contents Box (TOC)
   ========================================================================== */
function toggleContents() {
    const list = document.getElementById('contents-list');
    const toggleBtn = document.querySelector('.contents-toggle');
    
    if (list.style.display === 'none') {
        list.style.display = 'block';
        toggleBtn.textContent = '[hide]';
    } else {
        list.style.display = 'none';
        toggleBtn.textContent = '[show]';
    }
}

function initWikiContents() {
    const list = document.getElementById('contents-list');
    if (list) {
        list.style.display = 'block'; // defaults to open
    }
}

/* ==========================================================================
   Footer Cyberpunk Real-Time Clock
   ========================================================================== */
function initFooterTime() {
    const timeDisplay = document.getElementById('footer-time');
    if (!timeDisplay) return;

    function updateTime() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        
        timeDisplay.textContent = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }

    setInterval(updateTime, 1000);
    updateTime(); // initial load execution
}


/* ==========================================================================
   SVG Skills Radar Chart
   ========================================================================== */
function initRadarChart() {
    const svg = document.getElementById('skills-radar-chart');
    const legend = document.getElementById('chart-legend');
    if (!svg || !legend) return;

    const skillsData = [
        { label: "AI/ML Dev", value: 90 },
        { label: "Web Apps", value: 85 },
        { label: "Cybersecurity", value: 75 },
        { label: "Robotics", value: 70 },
        { label: "QA/Testing", value: 80 }
    ];

    const width = 400;
    const height = 400;
    const cx = width / 2;
    const cy = height / 2;
    const r = 135;
    const totalAxes = skillsData.length;

    // Populate Legend
    legend.innerHTML = skillsData.map(d => `
        <div class="legend-item">
            <span class="legend-color-dot" style="background: ${d.value >= 80 ? 'var(--neon-cyan)' : 'var(--neon-purple)'}"></span>
            <span>${d.label} (${d.value}%)</span>
        </div>
    `).join('');

    // Clear previous dynamic contents
    svg.innerHTML = '';

    // Draw background grid concentric levels
    const levels = 5;
    for (let j = 1; j <= levels; j++) {
        const levelRadius = (r / levels) * j;
        const points = [];
        for (let i = 0; i < totalAxes; i++) {
            const angle = i * (2 * Math.PI / totalAxes) - Math.PI / 2;
            const x = cx + Math.cos(angle) * levelRadius;
            const y = cy + Math.sin(angle) * levelRadius;
            points.push(`${x},${y}`);
        }
        
        const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        polygon.setAttribute('points', points.join(' '));
        polygon.setAttribute('class', 'radar-grid-web');
        svg.appendChild(polygon);
        
        // Draw helper concentric circle indicators
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', cx);
        circle.setAttribute('cy', cy);
        circle.setAttribute('r', levelRadius);
        circle.setAttribute('class', 'radar-grid-line');
        svg.appendChild(circle);
    }

    // Draw axes and labels
    const axisCoords = [];
    skillsData.forEach((skill, i) => {
        const angle = i * (2 * Math.PI / totalAxes) - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        axisCoords.push({ x, y, angle });

        // Line from center
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', cx);
        line.setAttribute('y1', cy);
        line.setAttribute('x2', x);
        line.setAttribute('y2', y);
        line.setAttribute('class', 'radar-axis-line');
        svg.appendChild(line);

        // Label
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        const labelRadius = r + 24;
        const lx = cx + Math.cos(angle) * labelRadius;
        const ly = cy + Math.sin(angle) * labelRadius;
        
        text.setAttribute('x', lx);
        text.setAttribute('y', ly + 4);
        text.setAttribute('class', 'radar-axis-label');
        text.textContent = skill.label;
        svg.appendChild(text);
    });

    // Plot data polygon
    const dataPoints = [];
    skillsData.forEach((skill, i) => {
        const angle = i * (2 * Math.PI / totalAxes) - Math.PI / 2;
        const valueRadius = (r * skill.value) / 100;
        const x = cx + Math.cos(angle) * valueRadius;
        const y = cy + Math.sin(angle) * valueRadius;
        dataPoints.push(`${x},${y}`);
    });

    const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    polygon.setAttribute('points', dataPoints.join(' '));
    polygon.setAttribute('class', 'radar-polygon');
    svg.appendChild(polygon);

    // Plot vertex dots with interactivity
    skillsData.forEach((skill, i) => {
        const angle = i * (2 * Math.PI / totalAxes) - Math.PI / 2;
        const valueRadius = (r * skill.value) / 100;
        const x = cx + Math.cos(angle) * valueRadius;
        const y = cy + Math.sin(angle) * valueRadius;

        const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', y);
        dot.setAttribute('r', '4');
        dot.setAttribute('class', 'radar-dot');
        
        // Dynamic tooltip logic on hover
        const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
        title.textContent = `${skill.label}: ${skill.value}%`;
        dot.appendChild(title);
        
        svg.appendChild(dot);
    });
}



/* ==========================================================================
   Did You Know? Widget
   ========================================================================== */
function initDykWidget() {
    const textEl = document.getElementById('dyk-text');
    const nextBtn = document.getElementById('dyk-next-btn');
    if (!textEl || !nextBtn) return;

    const facts = [
        "...that Shafim's autonomous firefighter robot Fenix uses computer vision pathfinding and thermal imaging?",
        "...that the SQAT Club at DIU organizes coding hackathons and automated test bootcamps?",
        "...that Shafim's team Cortex Crew won 1st Runner-Up at the ICADHI IEEE International Congress?",
        "...that Shafim holds an Object-Oriented Programming in Java certification from Simplilearn?",
        "...that this portfolio's black/neon layout is styled to blend Wikipedia guidelines with Gibsonian cyberpunk hacker elements?"
    ];

    let currentFactIndex = 0;
    let dykTimer = null;

    function showNextFact() {
        textEl.style.opacity = '0';
        setTimeout(() => {
            currentFactIndex = (currentFactIndex + 1) % facts.length;
            textEl.textContent = facts[currentFactIndex];
            textEl.style.opacity = '1';
        }, 300);
    }

    nextBtn.addEventListener('click', () => {
        showNextFact();
        resetTimer();
    });

    function resetTimer() {
        if (dykTimer) clearInterval(dykTimer);
        dykTimer = setInterval(showNextFact, 12000); // cycle every 12s
    }

    resetTimer();
}

/* ==========================================================================
   Citation System & Modal
   ========================================================================== */
function initCitationModal() {
    const citeBtn = document.getElementById('cite-article-btn');
    const modal = document.getElementById('cite-modal');
    const closeBtn = document.getElementById('close-cite-modal');
    const tabBtns = document.querySelectorAll('.modal-tab-btn');
    const outputText = document.getElementById('citation-text');
    const copyBtn = document.getElementById('copy-citation-btn');

    if (!citeBtn || !modal || !closeBtn || !outputText || !copyBtn) return;

    const url = "https://shafiur-rahaman-shafim.vercel.app";

    const citations = {
        ieee: `S. R. Shafim, "Shafiur Rahman Shafim | Software Engineer & AI Enthusiast Portfolio," Vercel Projects, 2026. [Online]. Available: ${url}.`,
        bibtex: `@misc{shafim2026portfolio,\n  author = {Shafim, Shafiur Rahman},\n  title = {Shafiur Rahman Shafim | Software Engineer \\& AI Enthusiast Portfolio},\n  year = {2026},\n  howpublished = {\\url{${url}}}\n}`,
        apa: `Shafim, S. R. (2026). Shafiur Rahman Shafim | Software Engineer & AI Enthusiast Portfolio. Retrieved from ${url}`,
        mla: `Shafim, Shafiur Rahman. "Shafiur Rahman Shafim | Software Engineer & AI Enthusiast Portfolio." Vercel Projects, 2026, ${url}.`
    };

    function updateCitation(style) {
        outputText.textContent = citations[style];
    }

    citeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        updateCitation('ieee'); // default load style
        // reset active tabs
        tabBtns.forEach(btn => btn.classList.remove('active'));
        document.querySelector('.modal-tab-btn[data-style="ieee"]').classList.add('active');
        modal.style.display = 'flex';
    });

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // Close when clicking overlay
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateCitation(btn.getAttribute('data-style'));
        });
    });

    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(outputText.textContent).then(() => {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = `<i class="fa-solid fa-check"></i> COPIED_SUCCESSFULLY`;
            copyBtn.style.background = '#00ff66';
            copyBtn.style.color = '#050508';
            copyBtn.style.borderColor = '#00ff66';
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.style.background = '';
                copyBtn.style.color = '';
                copyBtn.style.borderColor = '';
            }, 2000);
        });
    });
}

/* ==========================================================================
   Collapsible & Draggable Cyberpunk CLI Terminal
   ========================================================================== */
function initCliTerminal() {
    const term = document.getElementById('terminal-widget');
    const toggleBtn = document.getElementById('terminal-toggle-btn');
    const input = document.getElementById('terminal-input');
    const history = document.getElementById('terminal-history');
    const termBody = document.getElementById('terminal-body');
    
    // Window actions buttons
    const minBtn = document.getElementById('term-min-btn');
    const maxBtn = document.getElementById('term-max-btn');
    const closeBtn = document.getElementById('term-close-btn');

    if (!term || !toggleBtn || !input || !history || !termBody) return;

    // Draggable code
    const header = document.getElementById('terminal-drag');
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;

    // Mouse events
    header.addEventListener('mousedown', (e) => {
        if (e.target.closest('.terminal-header-right')) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        const rect = term.getBoundingClientRect();
        initialLeft = rect.left;
        initialTop = rect.top;
        
        term.style.right = 'auto';
        term.style.bottom = 'auto';
        term.style.left = initialLeft + 'px';
        term.style.top = initialTop + 'px';
        e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        term.style.left = (initialLeft + dx) + 'px';
        term.style.top = (initialTop + dy) + 'px';
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
    });

    // Touch events for mobile/tablet drag support
    header.addEventListener('touchstart', (e) => {
        if (e.target.closest('.terminal-header-right')) return;
        isDragging = true;
        const touch = e.touches[0];
        startX = touch.clientX;
        startY = touch.clientY;
        const rect = term.getBoundingClientRect();
        initialLeft = rect.left;
        initialTop = rect.top;
        
        term.style.right = 'auto';
        term.style.bottom = 'auto';
        term.style.left = initialLeft + 'px';
        term.style.top = initialTop + 'px';
    });

    document.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const touch = e.touches[0];
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        term.style.left = (initialLeft + dx) + 'px';
        term.style.top = (initialTop + dy) + 'px';
    });

    document.addEventListener('touchend', () => {
        isDragging = false;
    });

    // Window action states
    toggleBtn.addEventListener('click', () => {
        term.classList.remove('minimized');
        input.focus();
    });

    minBtn.addEventListener('click', () => {
        term.classList.add('minimized');
    });

    maxBtn.addEventListener('click', () => {
        term.classList.toggle('maximized');
    });

    closeBtn.addEventListener('click', () => {
        term.classList.add('minimized');
    });

    // Focus input on body click
    termBody.addEventListener('click', () => {
        input.focus();
    });

    // Command handling
    let hackInterval = null;
    let isHacking = false;

    function stopHack() {
        if (hackInterval) {
            clearInterval(hackInterval);
            hackInterval = null;
        }
        isHacking = false;
        history.innerHTML = '';
        input.value = '';
        input.disabled = false;
        writeOutput("Matrix sequence halted. Secure prompt restored.");
        writeOutput("Type 'help' to review commands.");
        input.focus();
    }

    input.addEventListener('keydown', (e) => {
        if (isHacking) {
            stopHack();
            e.preventDefault();
            return;
        }

        if (e.key === 'Enter') {
            const cmd = input.value.trim().toLowerCase();
            input.value = '';

            if (!cmd) return;

            // log input
            writeLogInput(cmd);

            // route commands
            switch (cmd) {
                case 'help':
                    writeOutput(
                        "Available system commands:\n" +
                        "  help      - Display this list of options.\n" +
                        "  bio       - Render quick summary biography.\n" +
                        "  skills    - List programming stack and frameworks.\n" +
                        "  projects  - Show active codebase coordinates.\n" +
                        "  badges    - List verified digital credentials.\n" +
                        "  crew      - List Cortex Crew team roster coordinates.\n" +
                        "  hack      - Execute matrix threat simulation display.\n" +
                        "  clear     - Wipe shell scroll logging history.\n" +
                        "  minimize  - Drop shell terminal link to background."
                    );
                    break;
                case 'crew':
                case 'team':
                    writeOutput(
                        "Team Cortex Crew Roster & Coordinates:\n" +
                        "  - Shafiur Rahman Shafim : AI & Software Developer\n" +
                        "  - Md Kawser Ahmed       : Software Engineer (AI & Cyber Security)\n" +
                        "  - Arnob Kumar Paul      : Software Engineer & CP\n" +
                        "  - Abu Fahad Biddut      : Software Engineer & IoT Dev\n" +
                        "  - Al Fahad              : Visualizer & Packaging Designer"
                    );
                    break;
                case 'bio':
                    writeOutput(
                        "Subject: Shafiur Rahman Shafim\n" +
                        "Affiliation: Software Engineering Dept, DIU\n" +
                        "Position: Deputy Secretary, SQAT Club\n" +
                        "Focus: Full stack AI automation, cybersecurity analysis."
                    );
                    break;
                case 'skills':
                    writeOutput(
                        "Systems Stacks:\n" +
                        "  - Core Languages: JavaScript, Python, TypeScript, Java\n" +
                        "  - Front-end: HTML, CSS, Next.js, Tailwind CSS\n" +
                        "  - Back-end: Node.js, Express.js, Prisma ORM\n" +
                        "  - DB: PostgreSQL, MySQL\n" +
                        "  - Operations: Git, Software Testing, Prompt Engineering"
                    );
                    break;
                case 'projects':
                    writeOutput(
                        "Code repositories identified:\n" +
                        "  - MyClimate  : My Climate Story (NASA Space Apps) [https://github.com/Shafiur0/my-climate-story-2.o]\n" +
                        "  - TenderBldr : Tender Document Package Builder [https://devfest-242-35-792.vercel.app]\n" +
                        "  - AIDoc      : Sympton Analyzer [https://github.com/Shafiur0/AiDoc.s]\n" +
                        "  - Portfolio  : Wiki-Cyberpunk [https://shafiur-rahaman-shafim.vercel.app]\n" +
                        "  - WhisperWall: Confession board [https://whisper-wall-zeta.vercel.app]\n" +
                        "  - FitCheck   : Health track system [https://fitcheck-sand.vercel.app]"
                    );
                    break;
                case 'badges':
                    writeOutput(
                        "Verified Digital Badges:\n" +
                        "  - [Anthropic] Claude Academy: Introduction to Model Context Protocol (Dec 2026)\n" +
                        "  - [Google]    AI Boost Bites: Your Personal Feedback Agent (Nov 2026)\n" +
                        "  - [Anthropic] Claude Academy: Building effective human-agent teams (Nov 2026)\n" +
                        "  - [Anthropic] Claude Academy: Claude Code in action (Nov 2026)"
                    );
                    break;
                case 'clear':
                    history.innerHTML = '';
                    break;
                case 'minimize':
                    term.classList.add('minimized');
                    break;
                case 'hack':
                    runHackScreensaver();
                    break;
                default:
                    writeError(`SHELL_ERROR: Command '${cmd}' not recognized.`);
            }

            termBody.scrollTop = termBody.scrollHeight;
        }
    });

    // Global keypress listener during matrix hack to stop screensaver
    document.addEventListener('keydown', () => {
        if (isHacking) stopHack();
    });

    function writeLogInput(cmd) {
        const row = document.createElement('div');
        row.className = 'terminal-log-row';
        row.innerHTML = `<span class="terminal-log-input">guest@shafim_wiki:~$. ${cmd}</span>`;
        history.appendChild(row);
    }

    function writeOutput(text) {
        const row = document.createElement('div');
        row.className = 'terminal-log-row terminal-log-output';
        row.textContent = text;
        history.appendChild(row);
    }

    function writeError(text) {
        const row = document.createElement('div');
        row.className = 'terminal-log-row terminal-log-error';
        row.textContent = text;
        history.appendChild(row);
    }

    function runHackScreensaver() {
        isHacking = true;
        input.disabled = true;
        history.innerHTML = '';
        const banner = document.createElement('div');
        banner.style.color = '#00ff66';
        banner.style.fontFamily = 'monospace';
        history.appendChild(banner);

        const columns = 24;
        hackInterval = setInterval(() => {
            let rowText = '';
            for (let i = 0; i < columns; i++) {
                if (Math.random() > 0.3) {
                    rowText += Math.random() > 0.5 ? '1 ' : '0 ';
                } else {
                    rowText += '  ';
                }
            }
            const line = document.createElement('div');
            line.style.whiteSpace = 'pre';
            line.textContent = rowText;
            history.appendChild(line);
            
            // Limit output lines to prevent memory crash
            if (history.children.length > 30) {
                history.removeChild(history.firstChild);
            }
            termBody.scrollTop = termBody.scrollHeight;
        }, 60);
    }
}

/* ==========================================================================
   Interactive Hover Video Previews
   ========================================================================== */
function initProjectVideoPreviews() {
    const cards = document.querySelectorAll('.project-card');
    
    function getYouTubeId(url) {
        if (!url) return null;
        if (url.length === 11 && /^[a-zA-Z0-9_-]{11}$/.test(url)) {
            return url;
        }
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    }

    cards.forEach(card => {
        const youtubeUrl = card.getAttribute('data-youtube-url');
        const youtubeId = getYouTubeId(youtubeUrl);
        
        if (!youtubeId) return;

        const previewWrapper = card.querySelector('.project-preview-wrapper');
        const videoContainer = card.querySelector('.project-video-container');
        if (!previewWrapper || !videoContainer) return;

        let delayTimer = null;

        previewWrapper.addEventListener('mouseenter', () => {
            delayTimer = setTimeout(() => {
                if (videoContainer.children.length === 0) {
                    const iframe = document.createElement('iframe');
                    iframe.src = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${youtubeId}&modestbranding=1&rel=0&iv_load_policy=3&playsinline=1&enablejsapi=1`;
                    iframe.allow = 'autoplay; encrypted-media';
                    iframe.title = 'Project Preview Video';
                    videoContainer.innerHTML = '';
                    videoContainer.appendChild(iframe);
                }
                videoContainer.classList.add('active');
            }, 250);
        });

        previewWrapper.addEventListener('mouseleave', () => {
            if (delayTimer) {
                clearTimeout(delayTimer);
                delayTimer = null;
            }
            videoContainer.classList.remove('active');
            setTimeout(() => {
                if (!videoContainer.classList.contains('active')) {
                    videoContainer.innerHTML = '';
                }
            }, 300);
        });
    });
}

/* ==========================================================================
   Achievements Carousel & Fullscreen Lightbox
   ========================================================================== */
function initAchievementsCarousel() {
    const track = document.getElementById('carousel-track');
    const slides = document.querySelectorAll('.carousel-slide');
    const prevBtn = document.getElementById('carousel-prev-btn');
    const nextBtn = document.getElementById('carousel-next-btn');
    const indicatorContainer = document.getElementById('carousel-indicators');
    
    // Lightbox modal elements
    const lightbox = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxCaption = document.getElementById('lightbox-caption');

    if (!track || slides.length === 0) return;

    let currentSlide = 0;
    const slideCount = slides.length;
    let autoPlayTimer = null;
    const autoPlayInterval = 3000;

    function updateCarousel() {
        track.style.transform = `translateX(-${currentSlide * 100}%)`;
        
        slides.forEach((slide, idx) => {
            if (idx === currentSlide) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });

        const dots = indicatorContainer.querySelectorAll('.indicator-dot');
        dots.forEach((dot, idx) => {
            if (idx === currentSlide) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % slideCount;
        updateCarousel();
    }

    function prevSlide() {
        currentSlide = (currentSlide - 1 + slideCount) % slideCount;
        updateCarousel();
    }

    function resetAutoplay() {
        if (autoPlayTimer) clearInterval(autoPlayTimer);
        autoPlayTimer = setInterval(nextSlide, autoPlayInterval);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            nextSlide();
            resetAutoplay();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            prevSlide();
            resetAutoplay();
        });
    }

    if (indicatorContainer) {
        const dots = indicatorContainer.querySelectorAll('.indicator-dot');
        dots.forEach((dot, idx) => {
            dot.addEventListener('click', (e) => {
                e.stopPropagation();
                currentSlide = idx;
                updateCarousel();
                resetAutoplay();
            });
        });
    }

    document.addEventListener('keydown', (e) => {
        if (lightbox && lightbox.style.display === 'flex') return;
        if (e.key === 'ArrowRight') {
            nextSlide();
            resetAutoplay();
        } else if (e.key === 'ArrowLeft') {
            prevSlide();
            resetAutoplay();
        }
    });

    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const threshold = 50;
        if (touchStartX - touchEndX > threshold) {
            nextSlide();
            resetAutoplay();
        } else if (touchEndX - touchStartX > threshold) {
            prevSlide();
            resetAutoplay();
        }
    }

    resetAutoplay();

    if (lightbox && lightboxImg && lightboxClose) {
        slides.forEach(slide => {
            slide.addEventListener('click', () => {
                const img = slide.querySelector('.carousel-img');
                if (!img) return;

                if (autoPlayTimer) clearInterval(autoPlayTimer);

                lightboxImg.src = img.src;
                lightboxCaption.textContent = img.alt;
                lightbox.style.display = 'flex';
                
                setTimeout(() => {
                    lightbox.classList.add('open');
                }, 10);
            });
        });

        function closeLightbox() {
            lightbox.classList.remove('open');
            setTimeout(() => {
                lightbox.style.display = 'none';
                resetAutoplay();
            }, 300);
        }

        lightboxClose.addEventListener('click', closeLightbox);
        
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.style.display === 'flex') {
                closeLightbox();
            }
        });
    }
}

/* ==========================================================================
   Biography Section Image Gallery Feed
   ========================================================================== */
function initBioGallery() {
    const track = document.getElementById('bio-gallery-slides');
    const slides = track ? track.querySelectorAll('.gallery-slide') : [];
    const indicatorContainer = document.getElementById('bio-gallery-indicators');

    if (!track || slides.length <= 1) return;

    let currentSlide = 0;
    const slideCount = slides.length;
    let autoPlayTimer = null;
    const autoPlayInterval = 4000; // Increased to 4 seconds for better interactive comfort

    function updateGallery() {
        track.style.transform = `translateX(-${currentSlide * 100}%)`;
        
        slides.forEach((slide, idx) => {
            if (idx === currentSlide) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });

        if (indicatorContainer) {
            const dots = indicatorContainer.querySelectorAll('.gallery-indicator-dot');
            dots.forEach((dot, idx) => {
                if (idx === currentSlide) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        }
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % slideCount;
        updateGallery();
    }

    function prevSlide() {
        currentSlide = (currentSlide - 1 + slideCount) % slideCount;
        updateGallery();
    }

    function resetAutoplay() {
        if (autoPlayTimer) clearInterval(autoPlayTimer);
        autoPlayTimer = setInterval(nextSlide, autoPlayInterval);
    }

    // Indicators Dot Clicks
    if (indicatorContainer) {
        const dots = indicatorContainer.querySelectorAll('.gallery-indicator-dot');
        dots.forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                currentSlide = idx;
                updateGallery();
                resetAutoplay();
            });
        });
    }

    // Left/Right Nav Button Clicks
    const prevBtn = document.getElementById('bio-gallery-prev-btn');
    const nextBtn = document.getElementById('bio-gallery-next-btn');

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            prevSlide();
            resetAutoplay();
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            nextSlide();
            resetAutoplay();
        });
    }

    // Swipe Gesture Detection (Touch & Mouse Drag)
    let isDragging = false;
    let startX = 0;
    let currentX = 0;

    // Touch Support (Mobile)
    track.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
    }, { passive: true });

    track.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        currentX = e.touches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', () => {
        if (!isDragging) return;
        isDragging = false;
        const diff = startX - currentX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            resetAutoplay();
        }
    });

    // Mouse Drag Support (Desktop Swipe)
    track.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
        track.style.transition = 'none'; // Snappy initial click
    });

    track.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        currentX = e.clientX;
    });

    track.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false;
        track.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
        const diff = startX - currentX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            resetAutoplay();
        }
    });

    track.addEventListener('mouseleave', () => {
        if (isDragging) {
            isDragging = false;
            track.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
            updateGallery(); // Snap back
        }
    });

    resetAutoplay();
}

/* ==========================================================================
   Certifications Image Lightbox Zoom
   ========================================================================== */
function initCertificatesLightbox() {
    const certCards = document.querySelectorAll('.cert-card');
    const lightbox = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');

    if (!lightbox || !lightboxImg) return;

    certCards.forEach(card => {
        const trigger = card.querySelector('.cert-preview-wrapper');
        if (!trigger) return;

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const img = card.querySelector('.cert-preview-image');
            if (!img) return;

            lightboxImg.src = img.src;
            lightboxCaption.textContent = img.alt;
            lightbox.style.display = 'flex';
            
            setTimeout(() => {
                lightbox.classList.add('open');
            }, 10);
        });
    });
}

/* ==========================================================================
   Project Video Watch Button Generation
   ========================================================================== */
function initProjectVideoButtons() {
    const cards = document.querySelectorAll('.project-card');
    cards.forEach(card => {
        const youtubeUrl = card.getAttribute('data-youtube-url');
        if (!youtubeUrl) return;

        const desc = card.querySelector('.project-desc');
        if (!desc) return;

        const btnContainer = document.createElement('div');
        btnContainer.className = 'project-video-btn-container';
        
        const btn = document.createElement('a');
        btn.href = youtubeUrl;
        btn.target = '_blank';
        btn.rel = 'noopener noreferrer';
        btn.className = 'btn-video';
        btn.innerHTML = `<i class="fa-solid fa-circle-play"></i> Watch Video`;
        
        btnContainer.appendChild(btn);
        
        desc.parentNode.insertBefore(btnContainer, desc.nextSibling);
    });
}

/* ==========================================================================
   Media Broadcasts Video Section Player
   ========================================================================== */
function initVideoSection() {
    const wrappers = document.querySelectorAll('#videos .video-player-wrapper');
    
    wrappers.forEach(wrapper => {
        const placeholder = wrapper.querySelector('.video-thumbnail-placeholder');
        if (!placeholder) return;

        placeholder.addEventListener('click', () => {
            const rawUrl = wrapper.getAttribute('data-video-url');
            if (!rawUrl) return;

            let finalEmbedUrl = rawUrl;
            
            // Format YouTube URL params to play with sound and autoplay
            if (rawUrl.includes('youtube.com') || rawUrl.includes('youtu.be')) {
                const urlObj = new URL(rawUrl);
                urlObj.searchParams.set('autoplay', '1');
                urlObj.searchParams.set('mute', '0'); // ensure audio is on
                finalEmbedUrl = urlObj.toString();
            }

            // Add playing class to parent video-card to disable hover transitions
            const parentCard = wrapper.closest('.video-card');
            if (parentCard) {
                parentCard.classList.add('playing');
            }

            // Create iframe or element
            const iframe = document.createElement('iframe');
            iframe.src = finalEmbedUrl;
            iframe.title = "Video Player";
            iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
            iframe.allowFullscreen = true;
            
            // Clear placeholder and append player
            wrapper.innerHTML = '';
            wrapper.appendChild(iframe);
        });
     });
}

/* ==========================================================================
   Memories Gallery Filtering & Lightbox
   ========================================================================== */
function initMemoriesGallery() {
    const filterBtns = document.querySelectorAll('.gallery-filters .filter-btn');
    const cards = document.querySelectorAll('.memories-grid .memory-card');
    const lightbox = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');

    if (filterBtns.length === 0 || cards.length === 0) return;

    // Category Filtering
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Reset active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            cards.forEach(card => {
                const categories = card.getAttribute('data-category').split(' ');
                if (filterValue === 'all' || categories.includes(filterValue)) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    // Lightbox modal binding for Memories
    cards.forEach(card => {
        const wrapper = card.querySelector('.memory-image-wrapper');
        const img = card.querySelector('.memory-img');
        if (!wrapper || !img) return;

        wrapper.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!lightbox || !lightboxImg) return;

            lightboxImg.src = img.src;
            lightboxCaption.textContent = img.alt;
            lightbox.style.display = 'flex';
            
            setTimeout(() => {
                lightbox.classList.add('open');
            }, 10);
        });
    });
}

/* ==========================================================================
   Mobile Navigation Menu Drawer Logic
   ========================================================================== */
function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const closeBtn = document.getElementById('mobile-menu-close');
    const menuOverlay = document.getElementById('mobile-menu-overlay');
    const navLinks = document.querySelectorAll('.mobile-nav-link');
    const uplinkLink = document.querySelector('.mobile-menu-uplink');

    if (!toggleBtn || !closeBtn || !menuOverlay) return;

    function openMenu() {
        menuOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // prevent scrolling behind menu
    }

    function closeMenu() {
        menuOverlay.classList.remove('active');
        document.body.style.overflow = ''; // restore scrolling
    }

    toggleBtn.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', closeMenu);

    // Close menu when clicking navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeMenu();
        });
    });

    if (uplinkLink) {
        uplinkLink.addEventListener('click', () => {
            closeMenu();
        });
    }

    // Close menu if user clicks outside of the menu container
    menuOverlay.addEventListener('click', (e) => {
        if (e.target === menuOverlay) {
            closeMenu();
        }
    });
}

/* ==========================================================================
   Cortex Crew Interactive Lightbox
   ========================================================================== */
function initCrewLightbox() {
    const cards = document.querySelectorAll('.crew-achievement-card');
    const lightbox = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');

    if (!lightbox || !lightboxImg) return;

    cards.forEach(card => {
        const wrapper = card.querySelector('.crew-achievement-preview-wrapper');
        const img = card.querySelector('.crew-achievement-img');
        if (!wrapper || !img) return;

        wrapper.addEventListener('click', (e) => {
            e.stopPropagation();
            lightboxImg.src = img.src;
            lightboxCaption.textContent = img.alt;
            lightbox.style.display = 'flex';
            
            setTimeout(() => {
                lightbox.classList.add('open');
            }, 10);
        });
    });
}


/* ==========================================================================
   Skills Interactive Search & Filters Logic
   ========================================================================== */
function initSkillsFilter() {
    const searchInput = document.getElementById('skills-search');
    const filterBtns = document.querySelectorAll('.skills-filter-btn');
    const cards = document.querySelectorAll('.skill-category-card');
    
    if (!searchInput || filterBtns.length === 0 || cards.length === 0) return;
    
    let activeCategory = 'all';
    let searchTerm = '';
    
    // Category filter click handler
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.getAttribute('data-filter');
            applyFilters();
        });
    });
    
    // Search input handler
    searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value.toLowerCase().trim();
        applyFilters();
    });
    
    function applyFilters() {
        cards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            const categoryMatches = (activeCategory === 'all' || cardCategory === activeCategory);
            
            const badges = card.querySelectorAll('.skill-badge');
            const cardTitle = card.querySelector('h3').textContent.toLowerCase();
            
            if (searchTerm === '') {
                // Reset badge highlights/dimming
                badges.forEach(badge => {
                    badge.classList.remove('dimmed', 'highlighted');
                });
                
                // Toggle card visibility based solely on category
                if (categoryMatches) {
                    card.classList.remove('dimmed');
                } else {
                    card.classList.add('dimmed');
                }
            } else {
                let cardHasMatch = cardTitle.includes(searchTerm);
                
                badges.forEach(badge => {
                    const badgeText = badge.textContent.toLowerCase();
                    if (badgeText.includes(searchTerm)) {
                        badge.classList.add('highlighted');
                        badge.classList.remove('dimmed');
                        cardHasMatch = true;
                    } else {
                        badge.classList.remove('highlighted');
                        badge.classList.add('dimmed');
                    }
                });
                
                // Show card if it matches the active category AND has at least one search match
                if (categoryMatches && cardHasMatch) {
                    card.classList.remove('dimmed');
                } else {
                    card.classList.add('dimmed');
                    // Dim all badges if the entire card is filtered out
                    badges.forEach(badge => {
                        badge.classList.remove('highlighted');
                        badge.classList.add('dimmed');
                    });
                }
            }
        });
    }
}

function initCertificatesFilter() {
    const filterBtns = document.querySelectorAll('.cert-filter-btn');
    const cards = document.querySelectorAll('.certificates-grid .cert-card');
    
    if (filterBtns.length === 0 || cards.length === 0) return;
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons and add to the clicked one
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const activeFilter = btn.getAttribute('data-filter');
            
            // Loop through all certificate cards
            cards.forEach(card => {
                const cardCategories = (card.getAttribute('data-category') || '').split(' ');
                
                if (activeFilter === 'all' || cardCategories.includes(activeFilter)) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });
}

/* ==========================================================================
   Verified Digital Badges Issuer Filter
   ========================================================================== */
function initBadgesFilter() {
    const filterBtns = document.querySelectorAll('.badge-filter-btn');
    const cards = document.querySelectorAll('.badges-grid .verified-badge-card');

    if (filterBtns.length === 0 || cards.length === 0) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const activeFilter = btn.getAttribute('data-filter');

            cards.forEach(card => {
                const issuers = (card.getAttribute('data-issuer') || '').split(' ');
                if (activeFilter === 'all' || issuers.includes(activeFilter)) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });
}


