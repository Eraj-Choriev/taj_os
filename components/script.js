// TajOS Custom Script

document.addEventListener('DOMContentLoaded', () => {
    // ========== Navbar scroll effect ==========
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(10, 10, 10, 0.95)';
            navbar.style.borderBottom = '1px solid rgba(118, 185, 0, 0.3)';
        } else {
            navbar.style.background = 'rgba(10, 10, 10, 0.8)';
            navbar.style.borderBottom = '1px solid rgba(255, 255, 255, 0.1)';
        }
    });

    // ========== Services Carousel ==========
    const track = document.getElementById('carousel-track');
    const nextBtn = document.getElementById('carousel-next');
    const prevBtn = document.getElementById('carousel-prev');
    const dotsContainer = document.getElementById('carousel-dots');

    if (!track || !dotsContainer) return;

    const cards = Array.from(track.querySelectorAll('.service-card'));
    const totalCards = cards.length;
    const cardsPerView = 3;
    const totalPages = Math.ceil(totalCards / cardsPerView);
    let currentPage = 0;
    let isAnimating = false;

    // Generate pagination dots
    for (let i = 0; i < totalPages; i++) {
        const dot = document.createElement('button');
        dot.classList.add('carousel-dot');
        dot.setAttribute('aria-label', `Page ${i + 1}`);
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => {
            if (!isAnimating && i !== currentPage) goToPage(i);
        });
        dotsContainer.appendChild(dot);
    }

    const dots = dotsContainer.querySelectorAll('.carousel-dot');

    function updateDots() {
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentPage);
        });
    }

    function getCardWidth() {
        const card = cards[0];
        if (!card) return 0;
        const style = getComputedStyle(track);
        const gap = parseFloat(style.gap) || 30;
        return card.offsetWidth + gap;
    }

    function goToPage(page) {
        if (isAnimating) return;

        // Wrap around
        if (page < 0) page = totalPages - 1;
        if (page >= totalPages) page = 0;

        isAnimating = true;
        currentPage = page;

        const cardWidth = getCardWidth();
        const offset = currentPage * cardsPerView * cardWidth;

        track.style.transform = `translateX(-${offset}px)`;
        updateDots();

        // Unlock after the transition completes
        setTimeout(() => {
            isAnimating = false;
        }, 400);
    }

    // Navigation button handlers
    if (nextBtn) {
        nextBtn.addEventListener('click', () => goToPage(currentPage + 1));
    }
    if (prevBtn) {
        prevBtn.addEventListener('click', () => goToPage(currentPage - 1));
    }

    // Recalculate on resize (debounced)
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            track.style.transition = 'none';
            goToPage(currentPage);
            requestAnimationFrame(() => {
                track.style.transition = '';
            });
        }, 150);
    });

    // Touch / swipe support
    let startX = 0;
    let isDragging = false;

    track.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        if (!isDragging) return;
        isDragging = false;
        const endX = e.changedTouches[0].clientX;
        const diff = startX - endX;

        if (Math.abs(diff) > 50) {
            diff > 0 ? goToPage(currentPage + 1) : goToPage(currentPage - 1);
        }
    });

    // Keyboard navigation when section is in viewport
    document.addEventListener('keydown', (e) => {
        const section = document.getElementById('services-section');
        if (!section) return;
        const rect = section.getBoundingClientRect();
        const inView = rect.top < window.innerHeight && rect.bottom > 0;
        if (!inView) return;

        if (e.key === 'ArrowRight') goToPage(currentPage + 1);
        if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
    });
});
