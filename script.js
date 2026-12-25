
// ==========================================
// אלמנטים מהעמוד
// ==========================================

const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const noSlot = document.getElementById('noSlot');

const questionBox = document.getElementById('questionBox');
const answerBox = document.getElementById('answerBox');

const confettiLayer = document.getElementById('confettiLayer');
const floatingHearts = document.getElementById('floatingHearts');


// ==========================================
// משתנים של כפתור הלא
// ==========================================

let x = 0;
let y = 0;
let targetX = 0;
let targetY = 0;
let isDetached = false;
let pointerX = -9999;
let pointerY = -9999;
let rafId = null;
let lastTime = 0;
let celebrationStarted = false;

const PADDING = 24;
const SENSE_RADIUS = 135;
const STEP_SIZE = 95;
const MAX_HEARTS = 25;


// ==========================================
// לבבות ברקע
// ==========================================

function createBackgroundHeart() {
    if (floatingHearts.children.length >= MAX_HEARTS) return;

    const heart = document.createElement('span');
    heart.className = 'background-heart';
    heart.textContent = Math.random() > 0.5 ? '♡' : '♥';

    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.fontSize = (12 + Math.random() * 16) + 'px';
    heart.style.animationDuration = (8 + Math.random() * 8) + 's';

    floatingHearts.appendChild(heart);

    heart.addEventListener('animationend', () => {
        heart.remove();
    });
}

const backgroundInterval = setInterval(createBackgroundHeart, 1200);


// ==========================================
// מנגנון הבריחה של כפתור הלא
// ==========================================

function detachButton() {
    if (isDetached) return;

    const rect = noBtn.getBoundingClientRect();

    noSlot.style.width = rect.width + 'px';
    noSlot.style.height = rect.height + 'px';

    document.body.appendChild(noBtn);

    x = rect.left;
    y = rect.top;
    targetX = x;
    targetY = y;

    noBtn.classList.add('moving');
    noBtn.style.transition = 'none';
    noBtn.style.willChange = 'transform';
    noBtn.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    isDetached = true;
    lastTime = performance.now();
    rafId = requestAnimationFrame(animate);
}

function nudgeAway(px, py, boost = 1) {
    const w = noBtn.offsetWidth;
    const h = noBtn.offsetHeight;
    const maxX = Math.max(PADDING, window.innerWidth - w - PADDING);
    const maxY = Math.max(PADDING, window.innerHeight - h - PADDING);

    const cx = targetX + w / 2;
    const cy = targetY + h / 2;
    const dx = cx - px;
    const dy = cy - py;
    const dist = Math.hypot(dx, dy);

    if (dist >= SENSE_RADIUS * boost) return;

    const nx = dist > 0.001 ? dx / dist : 1;
    const ny = dist > 0.001 ? dy / dist : 0;
    const step = STEP_SIZE * boost;

    let nextX = targetX + nx * step;
    let nextY = targetY + ny * step;

    if (nextX <= PADDING || nextX >= maxX) {
        nextX = Math.min(Math.max(PADDING, nextX), maxX);
        nextY += (cy < window.innerHeight / 2 ? 1 : -1) * step * 0.9;
    }

    if (nextY <= PADDING || nextY >= maxY) {
        nextY = Math.min(Math.max(PADDING, nextY), maxY);
        nextX += (cx < window.innerWidth / 2 ? 1 : -1) * step * 0.9;
    }

    const yesRect = yesBtn.getBoundingClientRect();
    const margin = 36;

    const overlapsYes =
        nextX + w > yesRect.left - margin &&
        nextX < yesRect.right + margin &&
        nextY + h > yesRect.top - margin &&
        nextY < yesRect.bottom + margin;

    if (overlapsYes) {
        nextY = yesRect.top > window.innerHeight / 2
            ? yesRect.top - h - margin - 10
            : yesRect.bottom + margin + 10;
    }

    targetX = Math.min(Math.max(PADDING, nextX), maxX);
    targetY = Math.min(Math.max(PADDING, nextY), maxY);
}

function animate(now) {
    if (!isDetached || questionBox.classList.contains('hidden')) return;

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    nudgeAway(pointerX, pointerY, 1);

    const smooth = 1 - Math.exp(-15.5 * dt);

    x += (targetX - x) * smooth;
    y += (targetY - y) * smooth;

    noBtn.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;

    rafId = requestAnimationFrame(animate);
}

document.addEventListener('pointermove', (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;

    if (questionBox.classList.contains('hidden')) return;

    const rect = noBtn.getBoundingClientRect();

    const dist = Math.hypot(
        rect.left + rect.width / 2 - pointerX,
        rect.top + rect.height / 2 - pointerY
    );

    if (dist < SENSE_RADIUS) {
        detachButton();
    }
});

noBtn.addEventListener('pointerenter', (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;

    detachButton();
    nudgeAway(pointerX, pointerY, 1.35);
});

noBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();

    pointerX = e.clientX;
    pointerY = e.clientY;

    detachButton();
    nudgeAway(pointerX, pointerY, 1.5);
});

noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();

    nudgeAway(e.clientX || pointerX, e.clientY || pointerY, 1.6);
});

window.addEventListener('resize', () => {
    if (!isDetached) return;

    const w = noBtn.offsetWidth;
    const h = noBtn.offsetHeight;

    const maxX = Math.max(PADDING, window.innerWidth - w - PADDING);
    const maxY = Math.max(PADDING, window.innerHeight - h - PADDING);

    targetX = Math.min(Math.max(PADDING, targetX), maxX);
    targetY = Math.min(Math.max(PADDING, targetY), maxY);

    x = Math.min(Math.max(PADDING, x), maxX);
    y = Math.min(Math.max(PADDING, y), maxY);

    noBtn.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
});


// ==========================================
// אפקט לבבות במסך ההצלחה
// ==========================================

function spawnHeart() {
    const heart = document.createElement('span');
    heart.className = 'heart-confetti';
    heart.textContent = '❤️';

    const size = 14 + Math.random() * 20;
    const duration = 3 + Math.random() * 2.5;

    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.fontSize = size + 'px';
    heart.style.animationDuration = duration + 's';

    confettiLayer.appendChild(heart);

    heart.addEventListener('animationend', () => {
        heart.remove();
    });
}


// ==========================================
// לחיצה על כן ומעבר למסך ההצלחה
// ==========================================

yesBtn.addEventListener('click', () => {
    if (celebrationStarted) return;

    celebrationStarted = true;

    if (rafId) cancelAnimationFrame(rafId);

    clearInterval(backgroundInterval);

    noBtn.style.display = 'none';

    questionBox.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
    questionBox.style.opacity = '0';
    questionBox.style.transform = 'translateY(-12px)';

    setTimeout(() => {
        questionBox.classList.add('hidden');
        answerBox.classList.remove('hidden');

        answerBox.style.opacity = '0';
        answerBox.style.transform = 'translateY(15px)';

        requestAnimationFrame(() => {
            answerBox.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            answerBox.style.opacity = '1';
            answerBox.style.transform = 'translateY(0)';
        });

        for (let i = 0; i < 35; i++) {
            setTimeout(spawnHeart, i * 100);
        }

    }, 380);
});


// ==========================================
// בחירת שעות אוטומטית
// ==========================================

const timeSelect = document.getElementById('timeInput');

for (let hour = 7; hour <= 23; hour++) {

    for (let minute = 0; minute < 60; minute += 30) {

        if (hour === 23 && minute > 0) continue;

        const time =
            String(hour).padStart(2, '0') + ':' +
            String(minute).padStart(2, '0');

        const option = document.createElement('option');

        option.value = time;
        option.textContent = time;

        timeSelect.appendChild(option);
    }
}


// ==========================================
// חיבור ל-Google Sheets
// ==========================================

const confirmDateBtn = document.getElementById('confirmDateBtn');
const dateInput = document.getElementById('dateInput');
const dateStatus = document.getElementById('dateStatus');

const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx_B_jAhq_hvuEACd7Sgis6DbuI3ScMA9dX2O0CP23Ho4Rk69bSCT72PS4cIhWljXnd/exec";


// הגדרת תאריך מינימלי להיום

function getLocalDate() {
    const today = new Date();

    return [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
    ].join('-');
}

dateInput.min = getLocalDate();


// שליחת הבחירה

let dateSubmissionStarted = false;

confirmDateBtn.addEventListener('click', async () => {

    const selectedDate = dateInput.value;
    const selectedTime = timeSelect.value;

    // בדיקת שדות

    if (!selectedDate || !selectedTime) {
        dateStatus.textContent =
            'רגע, צריך לבחור גם תאריך וגם שעה ❤️';
        return;
    }

    // בדיקת תאריך

    if (selectedDate < getLocalDate()) {
        dateStatus.textContent =
            'אי אפשר לבחור תאריך שכבר עבר.';
        return;
    }

    // מניעת שליחה כפולה

    if (dateSubmissionStarted) return;

    dateSubmissionStarted = true;

    confirmDateBtn.disabled = true;
    confirmDateBtn.textContent = 'שולחת את הבחירה...';

    dateStatus.textContent = '';

    try {

        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify({
                date: selectedDate,
                time: selectedTime
            })
        });

        // במצב no-cors אין אפשרות לקרוא את תשובת Google.
        // לכן לא מציגים אישור שהשמירה הצליחה בוודאות.

        dateStatus.textContent =
            'הבקשה נשלחה! מקווה שהולך להיות לנו ערב מושלם ❤️';

        confirmDateBtn.textContent = 'הבחירה נשלחה ♥';

    } catch (error) {

        dateStatus.textContent =
            'לא הצלחנו לשלוח את הבחירה. נסי שוב.';

        confirmDateBtn.disabled = false;
        confirmDateBtn.textContent = 'מאשרת, יש לנו דייט ♥';

        dateSubmissionStarted = false;

        console.error('Google Sheets error:', error);
    }
});
