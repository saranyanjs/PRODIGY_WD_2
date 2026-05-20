const DOM = {
    navbar: document.getElementById('navbar'),
    hours: document.getElementById('hours'),
    minutes: document.getElementById('minutes'),
    seconds: document.getElementById('seconds'),
    milliseconds: document.getElementById('milliseconds'),
    startStopBtn: document.getElementById('startStopBtn'),
    lapBtn: document.getElementById('lapBtn'),
    resetBtn: document.getElementById('resetBtn'),
    lapsList: document.getElementById('lapsList'),
    lapsCount: document.getElementById('lapsCount'),
    progressCircle: document.getElementById('progressCircle')
};

// State
let startTime = 0;
let elapsedTime = 0;
let timerInterval = null;
let isRunning = false;
let laps = [];
let lastLapTime = 0;

// Progress Ring Setup
const radius = DOM.progressCircle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;
DOM.progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
DOM.progressCircle.style.strokeDashoffset = circumference;

// Format Function (HH:MM:SS:MS)
function formatTime(time) {
    const dates = new Date(time);
    
    // Manual calculation to support durations > 24 hours just in case
    const hours = Math.floor(time / (1000 * 60 * 60));
    const minutes = Math.floor((time % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((time % (1000 * 60)) / 1000);
    const milliseconds = Math.floor((time % 1000) / 10); // 2 digits
    
    return {
        hours: hours.toString().padStart(2, '0'),
        minutes: minutes.toString().padStart(2, '0'),
        seconds: seconds.toString().padStart(2, '0'),
        milliseconds: milliseconds.toString().padStart(2, '0')
    };
}

function updateDisplay() {
    const formatted = formatTime(elapsedTime);
    DOM.hours.textContent = formatted.hours;
    DOM.minutes.textContent = formatted.minutes;
    DOM.seconds.textContent = formatted.seconds;
    DOM.milliseconds.textContent = formatted.milliseconds;
    
    // Update progress circle (1 minute full rotation)
    const msInMinute = 60000;
    const progress = (elapsedTime % msInMinute) / msInMinute;
    const offset = circumference - progress * circumference;
    DOM.progressCircle.style.strokeDashoffset = offset;
}

function startTimer() {
    startTime = performance.now() - elapsedTime;
    timerInterval = requestAnimationFrame(updateTimer);
    isRunning = true;
    
    DOM.startStopBtn.textContent = 'Pause';
    DOM.startStopBtn.classList.add('pause');
    DOM.lapBtn.disabled = false;
}

function pauseTimer() {
    cancelAnimationFrame(timerInterval);
    isRunning = false;
    
    DOM.startStopBtn.textContent = 'Start';
    DOM.startStopBtn.classList.remove('pause');
    DOM.resetBtn.disabled = false;
}

function updateTimer(currentTime) {
    elapsedTime = currentTime - startTime;
    updateDisplay();
    timerInterval = requestAnimationFrame(updateTimer);
}

function resetTimer() {
    pauseTimer();
    elapsedTime = 0;
    lastLapTime = 0;
    laps = [];
    updateDisplay();
    
    // Reset ring
    DOM.progressCircle.style.strokeDashoffset = circumference;
    
    // Clear UI
    DOM.lapsList.innerHTML = '';
    DOM.lapsCount.textContent = '0 laps';
    
    // Disable buttons
    DOM.lapBtn.disabled = true;
    DOM.resetBtn.disabled = true;
}

function addLap() {
    const currentLapTime = elapsedTime - lastLapTime;
    const totalTimeFormatted = formatTime(elapsedTime);
    const lapTimeFormatted = formatTime(currentLapTime);
    
    laps.unshift({
        number: laps.length + 1,
        lapTime: `${lapTimeFormatted.minutes}:${lapTimeFormatted.seconds}.${lapTimeFormatted.milliseconds}`,
        totalTime: `${totalTimeFormatted.minutes}:${totalTimeFormatted.seconds}.${totalTimeFormatted.milliseconds}`
    });
    
    lastLapTime = elapsedTime;
    renderLaps();
    DOM.resetBtn.disabled = false; // Allow reset if there's a lap
}

function renderLaps() {
    DOM.lapsCount.textContent = `${laps.length} lap${laps.length !== 1 ? 's' : ''}`;
    
    // Create new element instead of re-rendering all to support animation properly
    const latestLap = laps[0];
    const li = document.createElement('li');
    li.className = 'lap-item';
    li.innerHTML = `
        <span class="lap-number">Lap ${latestLap.number.toString().padStart(2, '0')}</span>
        <span class="lap-diff">+${latestLap.lapTime}</span>
        <span class="lap-time">${latestLap.totalTime}</span>
    `;
    
    DOM.lapsList.prepend(li);
}

// Event Listeners
DOM.startStopBtn.addEventListener('click', () => {
    if (isRunning) {
        pauseTimer();
    } else {
        startTimer();
    }
});

DOM.lapBtn.addEventListener('click', () => {
    if (isRunning) {
        addLap();
    }
});

DOM.resetBtn.addEventListener('click', resetTimer);

// Floating Navbar Scroll Effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
        DOM.navbar.classList.add('scrolled');
    } else {
        DOM.navbar.classList.remove('scrolled');
    }
});

// Initialize display
updateDisplay();
