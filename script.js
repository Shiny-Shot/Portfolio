/* ---------- Helpers ---------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* ---------- Theme Toggle (persist) ---------- */
const themeToggle = $('#theme-toggle');
const root = document.documentElement;
const body = document.body;

function applyTheme(theme) {
    if (theme === 'light') body.classList.add('light');
    else body.classList.remove('light');
    localStorage.setItem('theme', theme);
    themeToggle.textContent = theme === 'light' ? '🌞' : '🌙';
}

const saved = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
applyTheme(saved);

themeToggle.addEventListener('click', () => {
    const newTheme = body.classList.contains('light') ? 'dark' : 'light';
    applyTheme(newTheme);
});

/* ---------- Hamburger / Mobile Nav ---------- */
const hamburger = $('#hamburger');
const mainNav = $('#main-nav');
hamburger.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(open));
});

/* Close mobile nav on link click */
$$('#main-nav a').forEach(a => a.addEventListener('click', () => {
    if (window.innerWidth <= 900) {
        mainNav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
    }
}));

/* ---------- Smooth Scroll for internal links ---------- */
// This is now handled by CSS 'scroll-behavior: smooth', but we keep
// the part that closes the mobile nav.
$$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
        const hash = a.getAttribute('href');
        if (hash.startsWith('#') && hash.length > 1) {
            // e.preventDefault(); // Keep default behavior for CSS smooth scroll
            const target = document.querySelector(hash);
            if (target) {
                // The 'scroll-padding-top' in CSS handles the offset
                // target.scrollIntoView({behavior: 'smooth', block: 'start'});
            }
        }
    });
});


/* ---------- Typing Effect ---------- */
const typedText = $('#typed-text');
if (typedText) { // ADDED: Check if element exists
    const phrases = [
        'Machine Learning Engineer',
        'Full Stack Developer',
        'Algorithmmic Problem Solver',
        'Open Source Enthusiast'
    ];
    let tIdx = 0, cIdx = 0, deleting = false, delay = 80;

    function tick() {
        const curr = phrases[tIdx];
        if (!deleting) {
            typedText.textContent = curr.slice(0, cIdx + 1);
            cIdx++;
            if (cIdx === curr.length) {
                deleting = true;
                setTimeout(tick, 900);
                return;
            }
        } else {
            typedText.textContent = curr.slice(0, cIdx - 1);
            cIdx--;
            if (cIdx === 0) {
                deleting = false;
                tIdx = (tIdx + 1) % phrases.length;
                setTimeout(tick, 300);
                return;
            }
        }
        setTimeout(tick, deleting ? delay / 2 : delay);
    }

    tick();
}


/* ---------- Carousel (drag + click + dots) ---------- */
const carousel = $('#carousel');
if (carousel) { // ADDED: Check if carousel exists
    const prevBtn = $('.carousel-btn.prev');
    const nextBtn = $('.carousel-btn.next');
    const dotsWrap = $('#carousel-dots');

    let index = 0;
    const cards = $$('.proj-card', carousel);
    const total = cards.length;

    /* create dots */
    for (let i = 0; i < total; i++) {
        const b = document.createElement('button');
        b.className = i === 0 ? 'active' : '';
        b.dataset.index = i;
        b.ariaLabel = `Go to project ${i + 1}`; // ADDED: Accessibility
        b.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(b);
    }

    function updateDots() {
        $$('.carousel-dots button').forEach((d, idx) => d.classList.toggle('active', idx === index));
    }

    /* compute slide width (card offset including gap) */
    function getSlideWidth() {
        if (cards.length === 0) return 0; // ADDED: Safety check
        const style = getComputedStyle(cards[0]);
        const gap = parseFloat(getComputedStyle(carousel).gap || 18);
        return cards[0].offsetWidth + gap;
    }

    function goTo(i) {
        index = (i + total) % total;
        const w = getSlideWidth();
        carousel.style.transform = `translateX(${-index * w}px)`;
        updateDots();
    }

    prevBtn && prevBtn.addEventListener('click', () => goTo(index - 1));
    nextBtn && nextBtn.addEventListener('click', () => goTo(index + 1));

    /* drag support */
    let isDown = false, startX, scrollStart;
    carousel.addEventListener('pointerdown', (e) => {
        isDown = true;
        startX = e.clientX;
        carousel.style.cursor = 'grabbing';
    });
    window.addEventListener('pointerup', (e) => {
        if (!isDown) return;
        isDown = false;
        carousel.style.cursor = '';
        const diff = startX - e.clientX;
        const threshold = 40;
        if (diff > threshold) goTo(index + 1);
        else if (diff < -threshold) goTo(index - 1);
    });
    carousel.addEventListener('pointermove', (e) => {
        if (!isDown) return;
        e.preventDefault();
    });

    /* autoplay gentle */
    let carouselTimer = setInterval(() => goTo(index + 1), 6000);
    carousel.addEventListener('mouseenter', () => clearInterval(carouselTimer));
    carousel.addEventListener('mouseleave', () => carouselTimer = setInterval(() => goTo(index + 1), 6000));

    /* initial goTo to set transform */
    setTimeout(() => {
        goTo(0);
    }, 250);

    /* ADDED: Recalculate on resize */
    window.addEventListener('resize', () => goTo(index));
}


/* ---------- Section reveal on scroll ---------- */
const sectionsToAnimate = $$('.section-animate');
const revealObs = new IntersectionObserver(entries => {
    entries.forEach(ent => {
        if (ent.isIntersecting) ent.target.classList.add('show');
    });
}, {threshold: 0.12});
sectionsToAnimate.forEach(s => revealObs.observe(s));


/* ---------- Floating shapes parallax (mousemove) ---------- */
const shapes = $$('.float-shapes .shape');
window.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth) - 0.5;
    const y = (e.clientY / window.innerHeight) - 0.5;
    shapes.forEach((s, i) => {
        const speed = (i + 1) * 8;
        s.style.transform = `translate(${x * speed}px, ${y * speed}px) rotate(${x * 20}deg)`;
    });
});

/* ---------- Footer year ---------- */
const yearSpan = $('#year');
if (yearSpan) yearSpan.textContent = new Date().getFullYear();


/* ---------- Accessibility: make carousel keyboard accessible ---------- */
// This is a simple version; more robust would be needed for full ARIA
document.addEventListener('keydown', (e) => {
    // Only hijack if carousel is in focus (simplified)
    if (document.activeElement && document.activeElement.closest('.carousel-wrap')) {
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goTo(index - 1);
        }
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            goTo(index + 1);
        }
    }
});

/* ---------- NEW: Back to Top Button ---------- */
const backToTopBtn = $('#back-to-top');
if (backToTopBtn) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });
}

/* ---------- NEW: Active Nav Link on Scroll (Scroll-Spy) ---------- */
const sections = $$('section.section, section.hero'); // All sections to observe
const navLinks = $$('.main-nav a[data-section]');

const navObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.id;
            // Remove active from all
            navLinks.forEach(link => link.classList.remove('active'));
            // Add active to the matching link
            const activeLink = $(`.main-nav a[data-section="${id}"]`);
            if (activeLink) activeLink.classList.add('active');
        }
    });
}, {
    rootMargin: '-50% 0px -50% 0px', // Triggers when section is in middle of viewport
    threshold: 0
});

sections.forEach(sec => navObs.observe(sec));