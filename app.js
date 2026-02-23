/* =============================================
   남산케이블카 - Interactive Features
   ============================================= */

// Initialize Lenis for smooth scrolling
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    smoothTouch: false,
    touchMultiplier: 2,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Update ScrollTrigger on Lenis scroll
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

/* =============================================
   Altitude Indicator (0m → 262m)
   ============================================= */
const maxAltitude = 262; // 남산타워 높이
const altitudeNumber = document.getElementById('altitude-number');
const altitudeProgress = document.getElementById('altitude-progress');

ScrollTrigger.create({
    trigger: '#scroll-container',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
        const currentAltitude = Math.round(self.progress * maxAltitude);
        altitudeNumber.textContent = currentAltitude;
        altitudeProgress.style.height = `${self.progress * 100}%`;
    }
});

/* =============================================
   Message Transition based on Scroll
   ============================================= */
const messages = [
    { text: '남산의 하늘길을 따라<br>서울을 만나다', threshold: 0 },
    { text: '도심 위로<br>떠오르는 순간', threshold: 0.2 },
    { text: '262m<br>서울이 한눈에', threshold: 0.4 },
    { text: '특별한 순간을<br>남산에서', threshold: 0.6 },
    { text: '지금 바로<br>탑승하세요', threshold: 0.8 }
];

const mainMessage = document.getElementById('main-message');
let currentMessageIndex = 0;

ScrollTrigger.create({
    trigger: '#scroll-container',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
        const progress = self.progress;
        let newIndex = 0;

        for (let i = messages.length - 1; i >= 0; i--) {
            if (progress >= messages[i].threshold) {
                newIndex = i;
                break;
            }
        }

        if (newIndex !== currentMessageIndex) {
            currentMessageIndex = newIndex;
            gsap.to(mainMessage, {
                opacity: 0,
                y: -20,
                duration: 0.3,
                onComplete: () => {
                    mainMessage.innerHTML = messages[newIndex].text;
                    gsap.to(mainMessage, {
                        opacity: 1,
                        y: 0,
                        duration: 0.3
                    });
                }
            });
        }
    }
});

/* =============================================
   Section Animations
   ============================================= */
// ACT 2, 3 content fade in
gsap.utils.toArray('.act-content').forEach((content) => {
    gsap.fromTo(content,
        { opacity: 0, y: 50 },
        {
            opacity: 1,
            y: 0,
            duration: 1,
            scrollTrigger: {
                trigger: content,
                start: 'top 80%',
                end: 'top 50%',
                scrub: 1
            }
        }
    );
});

// Gallery items stagger animation
gsap.fromTo('.gallery-item',
    { opacity: 0, y: 30, scale: 0.9 },
    {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        stagger: 0.2,
        scrollTrigger: {
            trigger: '.gallery-grid',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        }
    }
);

// CTA Button animation
gsap.fromTo('.cta-container',
    { opacity: 0, y: 30 },
    {
        opacity: 1,
        y: 0,
        duration: 1,
        scrollTrigger: {
            trigger: '.cta-container',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        }
    }
);

/* =============================================
   Sidebar Menu
   ============================================= */
const menuBtn = document.querySelector('.menu-btn');
const closeBtn = document.querySelector('.close-btn');
const sidebar = document.querySelector('.sidebar-menu');
const overlay = document.querySelector('.sidebar-overlay');
const menuItems = document.querySelectorAll('.menu-item');

function openMenu() {
    sidebar.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeMenu() {
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

menuBtn.addEventListener('click', openMenu);
closeBtn.addEventListener('click', closeMenu);
overlay.addEventListener('click', closeMenu);

// Accordion menu
menuItems.forEach(item => {
    const title = item.querySelector('.menu-title');
    title.addEventListener('click', () => {
        // Close other open items
        menuItems.forEach(otherItem => {
            if (otherItem !== item && otherItem.classList.contains('active')) {
                otherItem.classList.remove('active');
            }
        });
        // Toggle current item
        item.classList.toggle('active');
    });
});

// Close menu on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('active')) {
        closeMenu();
    }
});

/* =============================================
   Weather Widget (Mock Data)
   ============================================= */
const weatherData = {
    conditions: ['☀️ 맑음', '⛅ 구름조금', '☁️ 흐림', '🌧️ 비', '❄️ 눈'],
    temperatures: [-5, -3, 0, 2, 5, 8],
    winds: ['북풍', '북동풍', '동풍', '남동풍', '남풍', '남서풍', '서풍', '북서풍']
};

function updateWeather() {
    const now = new Date();
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} (${days[now.getDay()]})`;

    document.getElementById('weather-date').textContent = dateStr;

    // 실제 기상청 API 연동 전 Mock 데이터 사용
    // 현재 시간 기준으로 일관된 mock 데이터 생성
    const hour = now.getHours();
    const conditionIndex = hour % weatherData.conditions.length;
    const tempIndex = hour % weatherData.temperatures.length;
    const windIndex = hour % weatherData.winds.length;
    const windSpeed = (hour % 5) + 1;

    const [weatherIcon, weatherDesc] = weatherData.conditions[conditionIndex].split(' ');
    document.getElementById('weather-icon').textContent = weatherIcon;
    document.getElementById('weather-temp').textContent = `${weatherData.temperatures[tempIndex]}°C`;
    document.getElementById('weather-wind').textContent = `💨 ${weatherData.winds[windIndex]} ${windSpeed}m/s`;
}

// Initialize weather
updateWeather();

// Update weather every hour
setInterval(updateWeather, 3600000);

/* =============================================
   Operation Status
   ============================================= */
function updateOperationStatus() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const currentTime = hours * 60 + minutes;

    // 운행시간: 10:00 ~ 23:00
    const openTime = 10 * 60; // 10:00
    const closeTime = 23 * 60; // 23:00

    const statusElement = document.getElementById('operation-status');
    const statusDot = statusElement.querySelector('.status-dot');
    const hoursElement = document.getElementById('operation-hours');

    if (currentTime >= openTime && currentTime < closeTime) {
        // 운행 중
        statusDot.className = 'status-dot running';
        statusElement.innerHTML = `<span class="status-dot running"></span> 현재 정상 운행중`;
        hoursElement.textContent = '운행시간: 10:00 ~ 23:00';
    } else {
        // 운행 종료
        statusDot.className = 'status-dot closed';
        statusElement.innerHTML = `<span class="status-dot closed"></span> 운행 종료`;
        hoursElement.textContent = '내일 10:00부터 운행';
    }
}

// Initialize operation status
updateOperationStatus();

// Update every minute
setInterval(updateOperationStatus, 60000);

/* =============================================
   Cable Car Frame Animation
   ============================================= */
// Swaying animation for the cabin only (pivot at hanger top)
gsap.to('#cabin-group', {
    rotation: 6,
    duration: 3,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
    transformOrigin: '50% 0%' // Pivot at the top of the group (hanger connection)
});

/* =============================================
   Video Background Fallback
   ============================================= */
const video = document.getElementById('bg-video');

video.addEventListener('error', () => {
    console.warn('Video failed to load, using fallback background');
    document.querySelector('.video-container').style.background =
        'linear-gradient(135deg, #0d1b2a 0%, #1a5f7a 50%, #2980b9 100%)';
});

// Ensure video plays on user interaction (for mobile)
document.addEventListener('touchstart', () => {
    if (video.paused) {
        video.play().catch(() => { });
    }
}, { once: true });

/* =============================================
   Page Load Animation
   ============================================= */
window.addEventListener('load', () => {
    // Fade in header
    gsap.fromTo('.main-header',
        { opacity: 0, y: -30 },
        { opacity: 1, y: 0, duration: 1, delay: 0.3 }
    );

    // Fade in cable car frame
    gsap.fromTo('.cablecar-frame',
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 1.2, delay: 0.5, ease: 'back.out(1.2)' }
    );

    // Fade in altitude indicator
    gsap.fromTo('.altitude-indicator',
        { opacity: 0, x: 30 },
        { opacity: 1, x: 0, duration: 0.8, delay: 1 }
    );

    // Fade in operation bar
    gsap.fromTo('.operation-bar',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, delay: 1.2 }
    );
});

/* =============================================
   Parallax Effect on Background
   ============================================= */
gsap.to('.video-container video', {
    scale: 1.1,
    scrollTrigger: {
        trigger: '#scroll-container',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1
    }
});

console.log('🚡 남산케이블카 랜딩 페이지 로드 완료');
