
// =============================================
// Scroll Spy Navigator Logic (Updated)
// =============================================
// Global functions for Sidebar (called via onclick HTML attributes)
window.toggleSidebar = function () {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.toggle('active');
};

window.toggleSubmenu = function (element) {
    // Navigate up to the menu item container to find related elements
    const menuItem = element.closest('.menu-item');
    if (!menuItem) return;

    // Close other open submenus (Accordion behavior)
    document.querySelectorAll('.menu-item.open').forEach(openItem => {
        if (openItem !== menuItem) {
            openItem.classList.remove('open');
        }
    });

    // Toggle current
    menuItem.classList.toggle('open');
};

document.addEventListener('DOMContentLoaded', () => {
    // Attach Sidebar Toggle to Menu Button
    const menuBtn = document.querySelector('.menu-btn');
    if (menuBtn) {
        menuBtn.addEventListener('click', window.toggleSidebar);
    }

    // Select specific sections for the customized navigation
    const sections = document.querySelectorAll("#act-1, #act-2, #act-3, #act-history, #act-safety");
    const navDots = document.querySelectorAll(".nav-dot");
    const progressLine = document.getElementById("nav-progress");
    const marker = document.getElementById("nav-marker");

    // Scroll Detection Options
    const observerOptions = {
        root: null,
        rootMargin: "-40% 0px -60% 0px", // Adjusted significantly to prevent early triggering. Top 40% hidden, Bottom 60% hidden = precise middle band check.
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const currentId = entry.target.getAttribute("id");

                // Find matching dot
                const activeDot = document.querySelector(`.nav-dot[href="#${currentId}"]`);

                if (activeDot) {
                    // 1. Reset all
                    navDots.forEach(dot => dot.classList.remove("active"));

                    // 2. Activate current
                    activeDot.classList.add("active");

                    // 3. Move Marker & Fill Line
                    const index = parseInt(activeDot.getAttribute("data-index"));
                    const totalDots = navDots.length - 1;
                    const percent = (index / totalDots) * 100;

                    if (progressLine) progressLine.style.height = `${percent}%`;
                    if (marker) marker.style.top = `${percent}%`;

                    // 4. Update Altitude Text
                    const altitudes = ["해발 100m", "해발 145m", "해발 190m", "해발 235m", "해발 262m"];
                    const altitudeEl = document.getElementById("nav-altitude");
                    if (altitudeEl && altitudes[index]) {
                        altitudeEl.textContent = altitudes[index];
                    }
                }
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));

    // Sidebar Scroll Spy Integration
    const sidebarObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const currentId = entry.target.getAttribute("id");

                // 1. Sidebar Link Highlight
                const sidebarLink = document.querySelector(`.sidebar-menu a[href="#${currentId}"]`);

                if (sidebarLink) {
                    // Reset all sidebar links
                    document.querySelectorAll('.sidebar-menu a').forEach(link => link.style.color = '');
                    document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => item.classList.remove('open'));

                    // Highlight current link
                    sidebarLink.style.color = '#ffc107'; // Active color

                    // Open parent menu item
                    const parentMenuItem = sidebarLink.closest('.menu-item');
                    if (parentMenuItem) {
                        parentMenuItem.classList.add('open');
                    }
                }
            }
        });
    }, observerOptions);

    // Observe sections for sidebar as well
    sections.forEach(section => sidebarObserver.observe(section));

    // Smooth Scroll Click Handler
    navDots.forEach(dot => {
        dot.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = dot.getAttribute('href').substring(1); // remove #
            const targetSection = document.getElementById(targetId);

            if (targetSection) {
                if (window.lenis) {
                    window.lenis.scrollTo(targetSection);
                } else {
                    targetSection.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
    // Display Current Date
    const dateDisplay = document.getElementById('current-date-display');
    if (dateDisplay) {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        dateDisplay.innerText = `${year}.${month}.${day}`;
    }
});

// =============================================
// Landmark Fullscreen Navigation Logic
// =============================================
const landmarkData = [
    {
        title: "N서울타워",
        desc: "서울의 가장 높은 곳에서 만나는 360도 파노라마 뷰.<br>계절마다 옷을 갈아입는 남산의 아름다운 전경을 감상해보세요.",
        specs: "<span>도착 고도 <strong>해발 479m</strong></span> <span class='divider'>|</span> <span>탑승 시간 <strong>편도 약 3분</strong></span> <span class='divider'>|</span> <span>추천 시간 <strong>일몰 ~ 야경</strong></span>",
        bgImage: "resources/gallery_sunset.png"
    },
    {
        title: "사랑의 자물쇠",
        desc: "수많은 연인들의 약속이 깃든 로맨틱한 명소.<br>서울의 스카이라인을 배경으로 영원한 사랑을 남겨보세요.",
        specs: "<span>위치 <strong>타워 광장 T2층</strong></span> <span class='divider'>|</span> <span>특징 <strong>수만 개의 자물쇠</strong></span>",
        bgImage: "resources/gallery_love_locks.png"
    },
    {
        title: "남산 팔각정",
        desc: "전통 건축미를 자랑하는 남산의 상징적인 휴식처.<br>이곳에서 내려다보는 서울 도심의 풍경은 그야말로 절경입니다.",
        specs: "<span>건립 <strong>1959년</strong></span> <span class='divider'>|</span> <span>용도 <strong>전통 문화 공간 및 쉼터</strong></span>",
        bgImage: "resources/gallery_night_view.png"
    }
];

// 명소 변경 함수 (UI 업데이트 + 타이머 리셋)
window.changeLandmark = function (index) {
    // 인덱스 범위 체크 및 순환
    if (index >= landmarkData.length) index = 0;
    if (index < 0) index = landmarkData.length - 1;

    // 현재 인덱스 업데이트
    currentLandmarkIndex = index;

    // UI 업데이트
    updateLandmarkUI(currentLandmarkIndex);

    // 타이머 리셋 (자동 롤링 재시작)
    resetLandmarkTimer();
};

// 실제 UI 변경 로직
function updateLandmarkUI(index) {
    const data = landmarkData[index];

    const titleEl = document.getElementById("lm-title");
    const descEl = document.getElementById("lm-desc");
    const specsEl = document.getElementById("lm-specs");
    const bgEl = document.getElementById("landmark-bg");

    if (titleEl) titleEl.innerHTML = data.title;
    if (descEl) descEl.innerHTML = data.desc;
    if (specsEl) specsEl.innerHTML = data.specs;

    // Use specific ID or class for background image if needed, but styling directly works
    if (bgEl) bgEl.style.backgroundImage = `url('${data.bgImage}')`;

    // Update Active Class on Menu Buttons
    const menuBtns = document.querySelectorAll("#lm-menu .menu-btn"); // Scope to landmark menu
    menuBtns.forEach((btn, i) => {
        if (i === index) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });
}

// Auto-Rotation Logic
let currentLandmarkIndex = 0;
let landmarkTimer;

function startLandmarkRotation() {
    landmarkTimer = setInterval(() => {
        let nextIndex = (currentLandmarkIndex + 1) % landmarkData.length;
        currentLandmarkIndex = nextIndex;
        updateLandmarkUI(currentLandmarkIndex);
    }, 5000);
}

function resetLandmarkTimer() {
    clearInterval(landmarkTimer);
    startLandmarkRotation();
}

// Initial Start
startLandmarkRotation();
