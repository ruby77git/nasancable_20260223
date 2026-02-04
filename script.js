// Initialize Lenis for smooth scrolling
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Loading Animation
window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    const logo = document.querySelector('.loader-logo');

    // Initial State: Bottom Left, Small
    gsap.set(logo, {
        xPercent: -50,
        yPercent: 50,
        left: '10%',
        bottom: '10%',
        scale: 0.5,
        rotation: -30, // Align with line
        autoAlpha: 1
    });

    const tl = gsap.timeline({
        onComplete: () => {
            gsap.to(loader, {
                opacity: 0,
                duration: 0.5,
                onComplete: () => loader.style.display = 'none'
            });
            gsap.from('.reveal-text', {
                y: 100,
                opacity: 0,
                duration: 1.5,
                stagger: 0.2,
                ease: 'power4.out'
            });
            gsap.to('.reveal-img', {
                opacity: 1,
                x: 0,
                duration: 1.5,
                ease: 'power4.out',
                delay: 0.5
            });
        }
    });

    // Reset position logic to be calculated from a specific start point for GSAP control
    // Actually, x/y is relative to current element position if we use gsap.to
    // But let's use global calculating for 'window.innerWidth'

    // We want to move visualy to top right.
    // The logo is currently at left: 10%, bottom: 10%.
    // To move to top right (approx right:10%, top:10%), we calculate distance.

    tl.to(logo, {
        left: '90%',
        bottom: '90%',
        scale: 1.5, // Grow
        duration: 2.5,
        ease: "power1.inOut"
    }, 0);

    // Subtle shake
    tl.to(logo, {
        rotation: -28, // Slight wobble from -30
        duration: 0.25,
        yoyo: true,
        repeat: 9,
        ease: "sine.inOut"
    }, 0);
});

// Altitude Counter Animation
// Map scroll progress to altitude (0m -> 475m)
const maxAltitude = 475;
const altitudeDisplay = document.getElementById('altitude-value');

ScrollTrigger.create({
    trigger: '#scroll-container',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
        const altitude = Math.floor(self.progress * maxAltitude);
        altitudeDisplay.textContent = altitude;
    }
});

// Act 2: Cable Car Ascent Effect
// As we scroll through Act 2, move the background down faster to simulate going up
gsap.to('#act-2 .bg-layer', {
    scrollTrigger: {
        trigger: '#act-2',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
    },
    y: 100, // Move down slowly (gentle parallax)
    scale: 1.05 // Very subtle zoom
});

// Act 3: Panorama Fade In
gsap.to('.bg-panorama', {
    scrollTrigger: {
        trigger: '#act-3',
        start: 'top center',
        end: 'center center',
        scrub: true
    },
    opacity: 1
});

// Act 4: Gallery Stagger
gsap.from('.gallery-item', {
    scrollTrigger: {
        trigger: '#act-4',
        start: 'top 80%'
    },
    y: 100,
    opacity: 0,
    duration: 1,
    stagger: 0.2,
    ease: 'power2.out'
});

// Time Slider Logic (Day/Night Mode)
const timeSlider = document.getElementById('time-slider');
const body = document.body;

// Attributes for time display
const timeDisplay = document.createElement('div');
timeDisplay.id = 'time-display';
timeDisplay.style.cssText = 'position: absolute; top: -30px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,0.5); padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; color: #fff; opacity: 0; transition: opacity 0.3s;';
document.querySelector('.time-slider-wrapper').appendChild(timeDisplay);
document.querySelector('.time-slider-wrapper').style.position = 'relative';

document.querySelector('.time-slider-wrapper').addEventListener('mouseenter', () => timeDisplay.style.opacity = '1');
document.querySelector('.time-slider-wrapper').addEventListener('mouseleave', () => timeDisplay.style.opacity = '0');

// Time Phases: Dawn(06:00) -> Morning(09:00) -> Noon(12:00) -> Afternoon(17:00) -> Night(20:00+)
// Mapping 0-100 to approx 24 hours? 
// Let's keep 0-100 scale but map realistic times to it for the visual check.
// 0 = 00:00, 50 = 12:00, 100 = 24:00 might be easier.

// Improved Colors for Phases
const phases = [
    { percent: 0, top: '#0F2027', bottom: '#203A43', label: '00:00' },    // Midnight
    { percent: 25, top: '#76b852', bottom: '#8DC26F', label: '06:00' },    // Dawn (Greenish/Fresh)
    { percent: 40, top: '#87CEEB', bottom: '#E0F7FA', label: '10:00' },    // Morning
    { percent: 50, top: '#4FACFE', bottom: '#00F2FE', label: '12:00' },    // Noon (Very Bright)
    { percent: 70, top: '#FF512F', bottom: '#DD2476', label: '17:00' },    // Sunset
    { percent: 85, top: '#2C3E50', bottom: '#4CA1AF', label: '20:00' },    // Evening
    { percent: 100, top: '#0F2027', bottom: '#203A43', label: '24:00' }     // Midnight
];

// Helper to find range
function getPhase(p) {
    for (let i = 0; i < phases.length - 1; i++) {
        if (p >= phases[i].percent && p <= phases[i + 1].percent) {
            return [phases[i], phases[i + 1]];
        }
    }
    return [phases[0], phases[1]]; // Fallback
}

function updateTime(percent) {
    const [start, end] = getPhase(percent);
    const range = end.percent - start.percent;
    const progress = (percent - start.percent) / range; // 0 to 1 within current phase

    const top = gsap.utils.interpolate(start.top, end.top, progress);
    const bottom = gsap.utils.interpolate(start.bottom, end.bottom, progress);

    // Update CSS variables directly for background
    document.documentElement.style.setProperty('--sky-top', top);
    document.documentElement.style.setProperty('--sky-bottom', bottom);

    // Calculate pseudo-time string
    // Map 0-100 to 0-24 hours
    const totalMinutes = (percent / 100) * 24 * 60;
    const hrs = Math.floor(totalMinutes / 60);
    const mins = Math.floor(totalMinutes % 60);
    const timeStr = `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    timeDisplay.textContent = timeStr;

    // Toggle Night Theme class
    // Night is roughly 20:00 (83%) to 06:00 (25%)
    // Simplified: Dark if percent > 75 or percent < 20
    if (percent > 75 || percent < 20) {
        body.classList.add('theme-night');
        body.classList.remove('theme-day');
    } else {
        body.classList.add('theme-day');
        body.classList.remove('theme-night');
    }

    // Update Operation Status based on simulated time
    updateOperationStatus(hrs);
}

timeSlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    updateTime(val);
});

// Initialize with Real Time
const now = new Date();
// Use user-provided current time logic or just local system time?
// User metadata says current time is provided.
// "The current local time is: ..." 
// We will just use new Date() client-side which equates to user's time.
const currentHrs = now.getHours();
const currentMins = now.getMinutes();
const currentPercent = ((currentHrs * 60 + currentMins) / (24 * 60)) * 100;

timeSlider.value = currentPercent;
updateTime(currentPercent);

// --- Modal Logic ---
const modal = document.getElementById('gallery-modal');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-desc');
const closeBtn = document.querySelector('.modal-close');
const galleryItems = document.querySelectorAll('.gallery-item');

galleryItems.forEach(item => {
    item.addEventListener('click', () => {
        const title = item.dataset.title;
        const desc = item.dataset.desc;

        modalTitle.textContent = title;
        modalDesc.textContent = desc;

        modal.classList.add('active');
    });
});

closeBtn.addEventListener('click', () => {
    modal.classList.remove('active');
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
    }
});

// Button Hover Effects (Magnetic effect could be added here if desired)

// --- Weather Widget Logic ---
const widgetDateDiff = document.getElementById('widget-date');
// Set today's date
const today = new Date();
const formattedDate = `${today.getFullYear()}년 ${String(today.getMonth() + 1).padStart(2, '0')}월 ${String(today.getDate()).padStart(2, '0')}일`;
widgetDateDiff.textContent = formattedDate;

// --- Operation Status Logic ---
const operationText = document.getElementById('operation-text');
const operationBar = document.querySelector('.operation-bar');

function updateOperationStatus(hrs) {
    // Operation hours: 10:00 ~ 23:00
    if (hrs >= 10 && hrs < 23) {
        operationText.innerHTML = "케이블카 <span class='status-highlight'>정상 운행</span>중입니다.";
        operationBar.classList.remove('closed');
    } else {
        operationText.innerHTML = "케이블카 <span class='status-highlight'>운행 종료</span>되었습니다.";
        operationBar.classList.add('closed');
    }
}

// --- Sidebar Menu Logic ---
// --- Sidebar Menu Logic ---
document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.querySelector('.menu-btn');
    const sidebarCloseBtn = document.querySelector('.sidebar-menu .close-btn');
    const sidebar = document.querySelector('.sidebar-menu');
    const overlay = document.querySelector('.sidebar-overlay');
    const menuItems = document.querySelectorAll('.menu-item');

    function toggleMenu() {
        if (!sidebar || !overlay) return;

        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');

        // Staggered Animation for Items
        if (sidebar.classList.contains('active')) {
            gsap.fromTo(menuItems,
                { x: -50, opacity: 0 },
                { x: 0, opacity: 1, duration: 0.5, stagger: 0.1, delay: 0.2, ease: "power2.out" }
            );
        }
    }

    if (menuBtn) menuBtn.addEventListener('click', toggleMenu);
    if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', toggleMenu);
    if (overlay) overlay.addEventListener('click', toggleMenu);
});
