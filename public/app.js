/* ════════════════════════════════════════════════════════
   ARIA – AI Interview Platform | App Logic
════════════════════════════════════════════════════════ */

'use strict';

// ─── State ───────────────────────────────────────────────────────────────────
const state = {
    sessionId: null,
    questionNumber: 0,
    isInterviewComplete: false,
    isMuted: false,
    isRecording: false,
    recognition: null,
    synthesis: window.speechSynthesis,
    timerInterval: null,
    startTime: null,
    currentSection: 'hero',
    webcamStream: null,
    countdownInterval: null,
    countdownSeconds: 45,
    isCountingDown: false,
};

let isListening = false;

// ─── Element References ───────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);

const el = {
    heroSection: $('heroSection'),
    setupSection: $('setupSection'),
    interviewSection: $('interviewSection'),
    evaluatingSection: $('evaluatingSection'),
    resultsSection: $('resultsSection'),
    dashboardSection: $('dashboardSection'),
    historyContainer: $('historyContainer'),
    startInterviewBtn: $('startInterviewBtn'),
    learnMoreBtn: $('learnMoreBtn'),
    interviewForm: $('interviewForm'),
    candidateName: $('candidateName'),
    experience: $('experience'),
    projects: $('projects'),
    jobTitle: $('jobTitle'),
    requiredSkills: $('requiredSkills'),
    jobDescription: $('jobDescription'),
    chatMessages: $('chatMessages'),
    answerInput: $('answerInput'),
    sendBtn: $('sendBtn'),
    micBtn: $('micBtn'),
    typingIndicator: $('typingIndicator'),
    progressBar: $('progressBar'),
    progressText: $('progressText'),
    ariaCore: $('ariaCore'),
    ariaStatusText: $('ariaStatusText'),
    infoRole: $('infoRole'),
    infoCandidate: $('infoCandidate'),
    infoDuration: $('infoDuration'),
    voiceVisualizer: $('voiceVisualizer'),
    muteBtn: $('muteBtn'),
    scoreNumber: $('scoreNumber'),
    scoreGrade: $('scoreGrade'),
    scoreRingProgress: $('scoreRingProgress'),
    verdictBadge: $('verdictBadge'),
    recommendationBadge: $('recommendationBadge'),
    scoreSummary: $('scoreSummary'),
    categoryBars: $('categoryBars'),
    strengthList: $('strengthList'),
    improvementList: $('improvementList'),
    detailedFeedback: $('detailedFeedback'),
    studyChips: $('studyChips'),
    metaDuration: $('metaDuration'),
    retakeBtn: $('retakeBtn'),
    newInterviewBtn: $('newInterviewBtn'),
    toast: $('toast'),
    toastMessage: $('toastMessage'),
    step1Dot: $('step1Dot'),
    step2Dot: $('step2Dot'),
    step3Dot: $('step3Dot'),
    formStep1: $('formStep1'),
    formStep2: $('formStep2'),
    formStep3: $('formStep3'),
    reviewName: $('reviewName'),
    reviewExp: $('reviewExp'),
    reviewJob: $('reviewJob'),
    reviewSkills: $('reviewSkills'),
    resultsSubtitle: $('resultsSubtitle'),
    webcamContainer: $('webcamContainer'),
    userWebcam: $('userWebcam'),
    // New references
    cameraTestSection: $('cameraTestSection'),
    cameraTestVideo: $('cameraTestVideo'),
    faceDetectedBadge: $('faceDetectedBadge'),
    cameraSuccessBox: $('cameraSuccessBox'),
    backToSetupFromCamBtn: $('backToSetupFromCamBtn'),
    proceedToMicBtn: $('proceedToMicBtn'),
    backToCamBtn: $('backToCamBtn'),

    deviceTestSection: $('deviceTestSection'),
    bigQuestionText: $('bigQuestionText'),
    recordBtnText: $('recordBtnText'),
    topMicIndicator: $('topMicIndicator'),
    topCamIndicator: $('topCamIndicator'),
    videoRecordingPulse: $('videoRecordingPulse'),
    startMicTestBtn: $('startMicTestBtn'),
    proceedToInterviewBtn: $('proceedToInterviewBtn'),
    backToSetupBtn: $('backToSetupBtn'),
    testVisualizer: $('testVisualizer'),
    testResult: $('testResult'),
    themeToggleBtn: $('themeToggle'),
};

// ─── Particle Canvas ──────────────────────────────────────────────────────────
function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animFrame;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 1.8 + 0.3;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = (Math.random() - 0.5) * 0.4;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.color = Math.random() > 0.5
                ? `rgba(99,102,241,${this.opacity})`
                : Math.random() > 0.5
                    ? `rgba(139,92,246,${this.opacity})`
                    : `rgba(6,182,212,${this.opacity})`;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    function initParticleArr() {
        particles = [];
        for (let i = 0; i < 120; i++) particles.push(new Particle());
    }

    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 100) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(99,102,241,${0.06 * (1 - dist / 100)})`;
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        drawConnections();
        animFrame = requestAnimationFrame(animate);
    }

    resize();
    initParticleArr();
    animate();
    window.addEventListener('resize', () => { resize(); initParticleArr(); });
}

// ─── Animated Counter ─────────────────────────────────────────────────────────
function animateCounters() {
    document.querySelectorAll('.stat-number').forEach(el => {
        const target = parseInt(el.dataset.target);
        let current = 0;
        const step = target / 60;
        const timer = setInterval(() => {
            current = Math.min(current + step, target);
            el.textContent = Math.floor(current);
            if (current >= target) clearInterval(timer);
        }, 30);
    });
}

// ─── Section Navigation ───────────────────────────────────────────────────────
function showSection(sectionId) {
    [el.heroSection, el.setupSection, el.cameraTestSection, el.deviceTestSection, el.interviewSection, el.evaluatingSection, el.resultsSection, el.dashboardSection]
        .forEach(s => s && s.classList.add('hidden'));

    document.getElementById('features').classList.add('hidden');

    const target = document.getElementById(sectionId);
    if (target) {
        target.classList.remove('hidden');
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    state.currentSection = sectionId;
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function showToast(message, icon = 'ℹ️', duration = 3500) {
    el.toast.querySelector('.toast-icon').textContent = icon;
    el.toastMessage.textContent = message;
    el.toast.classList.add('show');
    setTimeout(() => el.toast.classList.remove('show'), duration);
}

// ─── Form Steps ───────────────────────────────────────────────────────────────
function goToStep(step) {
    [el.formStep1, el.formStep2, el.formStep3].forEach((s, i) => {
        s.classList.toggle('hidden', i !== step - 1);
    });
    [el.step1Dot, el.step2Dot, el.step3Dot].forEach((d, i) => {
        d.classList.remove('active', 'done');
        if (i < step - 1) d.classList.add('done');
        else if (i === step - 1) d.classList.add('active');
    });
}

function validateStep1() {
    if (!el.candidateName.value.trim()) { showToast('Please enter your name', '⚠️'); return false; }
    if (!el.experience.value) { showToast('Please select experience level', '⚠️'); return false; }
    if (!el.projects.value.trim() || el.projects.value.trim().length < 20) {
        showToast('Please describe your projects in more detail', '⚠️'); return false;
    }
    return true;
}

function validateStep2() {
    if (!el.jobTitle.value.trim()) { showToast('Please enter the job title', '⚠️'); return false; }
    if (!el.jobDescription.value.trim() || el.jobDescription.value.trim().length < 20) {
        showToast('Please provide a more detailed job description', '⚠️'); return false;
    }
    if (!el.requiredSkills.value.trim()) { showToast('Please enter required skills', '⚠️'); return false; }
    return true;
}

function populateReview() {
    el.reviewName.textContent = el.candidateName.value;
    el.reviewExp.textContent = el.experience.value;
    el.reviewJob.textContent = el.jobTitle.value;
    el.reviewSkills.textContent = el.requiredSkills.value;
}

// ─── Interview Timer ──────────────────────────────────────────────────────────
function startTimer() {
    state.startTime = Date.now();
    if (state.timerInterval) clearInterval(state.timerInterval);
    state.timerInterval = setInterval(() => {
        const elapsed = Date.now() - state.startTime;
        const mins = String(Math.floor(elapsed / 60000)).padStart(2, '0');
        const secs = String(Math.floor((elapsed % 60000) / 1000)).padStart(2, '0');
        el.infoDuration.textContent = `${mins}:${secs}`;
    }, 1000);
}

function stopTimer() {
    if (state.timerInterval) clearInterval(state.timerInterval);
}

// ─── Webcam ───────────────────────────────────────────────────────────────────
async function startWebcam() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        state.webcamStream = stream;
        if (el.userWebcam) el.userWebcam.srcObject = stream;
        if (el.webcamContainer) el.webcamContainer.classList.remove('hidden');
    } catch (err) {
        console.warn('Webcam access denied or unavailable', err);
        showToast('Camera access denied. Video will not be shown.', '📸');
    }
}

function stopWebcam() {
    if (state.webcamStream) {
        state.webcamStream.getTracks().forEach(track => track.stop());
        state.webcamStream = null;
    }
    if (el.webcamContainer) el.webcamContainer.classList.add('hidden');
}

// ─── Camera Test Logic ──────────────────────────────────────────────────────
async function startCameraTest() {
    if (el.cameraSuccessBox) el.cameraSuccessBox.classList.add('hidden');
    if (el.faceDetectedBadge) el.faceDetectedBadge.classList.add('hidden');
    if (el.proceedToMicBtn) el.proceedToMicBtn.disabled = true;

    try {
        if (!state.webcamStream) {
            state.webcamStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }
        if (el.cameraTestVideo) el.cameraTestVideo.srcObject = state.webcamStream;

        // Simulate face detection delay
        setTimeout(() => {
            if (state.currentSection === 'cameraTestSection') {
                if (el.cameraSuccessBox) el.cameraSuccessBox.classList.remove('hidden');
                if (el.faceDetectedBadge) el.faceDetectedBadge.classList.remove('hidden');
                if (el.proceedToMicBtn) el.proceedToMicBtn.disabled = false;
            }
        }, 1500);

    } catch (err) {
        console.warn('Camera test access denied', err);
        showToast('Camera permission needed to proceed.', '📸');
    }
}

function stopCameraTest() {
    if (state.webcamStream) {
        state.webcamStream.getTracks().forEach(track => track.stop());
        state.webcamStream = null;
    }
}

// ─── ARIA State ───────────────────────────────────────────────────────────────
function setAriaState(mode) {
    el.ariaCore.className = 'aria-core';
    const vizBars = el.voiceVisualizer.querySelectorAll('.viz-bar');
    if (mode === 'speaking') {
        el.ariaCore.classList.add('speaking');
        el.ariaStatusText.textContent = 'Speaking...';
        vizBars.forEach(b => b.classList.add('active'));
    } else if (mode === 'thinking') {
        el.ariaCore.classList.add('thinking');
        el.ariaStatusText.textContent = 'Analyzing response...';
        vizBars.forEach(b => b.classList.remove('active'));
    } else if (mode === 'listening') {
        el.ariaStatusText.textContent = 'Listening...';
        vizBars.forEach(b => b.classList.remove('active'));
    } else {
        el.ariaStatusText.textContent = 'Ready';
        vizBars.forEach(b => b.classList.remove('active'));
    }
}

// ─── Text-to-Speech ───────────────────────────────────────────────────────────
function speak(text) {
    if (!text || typeof text !== 'string') {
        // No text – start countdown immediately so user can still answer
        if (!state.isInterviewComplete) { enableInput(); startCountdown(); }
        return;
    }
    if (state.isMuted || !state.synthesis) {
        // No TTS – start countdown immediately so user can still answer
        if (!state.isInterviewComplete) { enableInput(); startCountdown(); }
        return;
    }
    state.synthesis.cancel();
    const clean = text.replace(/[◈*_#`]/g, '');
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = 0.92;
    utterance.pitch = 1;
    utterance.volume = 1;
    const voices = state.synthesis.getVoices();
    // Prioritize known female voices like Siri (Samantha), Microsoft Zira, or Google Female voices.
    const preferred = voices.find(v => v.name.includes('Samantha'))
        || voices.find(v => v.name.includes('Zira'))
        || voices.find(v => v.name.includes('Google UK English Female'))
        || voices.find(v => v.name.includes('Google US English')) // Often female by default on Chromium
        || voices.find(v => v.name.toLowerCase().includes('female') && v.lang.startsWith('en'))
        || voices.find(v => v.lang.startsWith('en-US'))
        || voices[0];
    if (preferred) utterance.voice = preferred;
    utterance.onstart = () => setAriaState('speaking');
    utterance.onend = () => {
        setAriaState('listening');
        enableInput();
        // Auto-start recording countdown after ARIA finishes speaking
        if (!state.isInterviewComplete) startCountdown();
    };
    utterance.onerror = () => {
        setAriaState('listening');
        enableInput();
        if (!state.isInterviewComplete) startCountdown();
    };
    state.synthesis.speak(utterance);
}

// ─── Chat Messages / Display ──────────────────────────────────────────────────
function addMessage(role, content) {
    const container = el.chatMessages;
    if (role === 'interviewer' && content && el.bigQuestionText) {
        el.bigQuestionText.textContent = content;
    }

    // Fallback/hidden logic
    const intro = container?.querySelector('.chat-intro');
    if (intro) intro.remove();

    if (container) {
        const msg = document.createElement('div');
        msg.className = `message ${role}`;
        msg.innerHTML = `<div class="msg-bubble">${content}</div>`;
        container.appendChild(msg);
        container.scrollTop = container.scrollHeight;
    }
}

function showTyping(show) {
    if (el.typingIndicator) el.typingIndicator.classList.toggle('hidden', !show);
    if (show) {
        setAriaState('thinking');
        if (el.bigQuestionText) el.bigQuestionText.textContent = 'Analyzing your response...';
        if (el.sendBtn) el.sendBtn.disabled = true;
    }
}

function enableInput() {
    if (el.answerInput) el.answerInput.disabled = false;
}

function disableInput() {
    if (el.answerInput) el.answerInput.disabled = true;
    if (el.sendBtn) el.sendBtn.disabled = true;
    stopCountdown();
}

// ─── Auto Countdown Timer ─────────────────────────────────────────────────────
function startCountdown() {
    if (state.isCountingDown || state.isInterviewComplete) return;
    state.isCountingDown = true;
    state.countdownSeconds = 45;

    const ring = document.getElementById('countdownRing');
    const num = document.getElementById('countdownNum');
    const dot = document.getElementById('recordDotAuto');
    const label = document.getElementById('autoRecordLabel');
    const circumference = 163.4; // 2 * PI * 26

    if (ring) ring.style.strokeDashoffset = '0';
    if (num) num.textContent = '45';
    if (dot) dot.classList.add('recording');
    if (label) label.textContent = 'Listening...';

    // Start mic recording
    if (state.recognition) {
        if (el.answerInput) el.answerInput.value = '';
        try { state.recognition.start(); } catch (e) { /* already running */ }
    }

    state.countdownInterval = setInterval(() => {
        state.countdownSeconds--;
        const fraction = state.countdownSeconds / 45;
        const offset = circumference * (1 - fraction);

        if (ring) {
            ring.style.strokeDashoffset = offset;
            ring.classList.remove('warning', 'danger');
            if (state.countdownSeconds <= 10) ring.classList.add('danger');
            else if (state.countdownSeconds <= 20) ring.classList.add('warning');
        }
        if (num) num.textContent = state.countdownSeconds;

        if (state.countdownSeconds <= 0) {
            stopCountdown();
            // Auto-submit whatever was captured
            if (el.answerInput && el.answerInput.value.trim().length > 0) {
                handleSendAnswer();
            } else {
                // Submit a placeholder if nothing was said
                if (el.answerInput) el.answerInput.value = '(No answer provided)';
                handleSendAnswer();
            }
        }
    }, 1000);
}

function stopCountdown() {
    if (state.countdownInterval) {
        clearInterval(state.countdownInterval);
        state.countdownInterval = null;
    }
    state.isCountingDown = false;
    if (state.recognition && state.isRecording) {
        try { state.recognition.stop(); } catch (e) { }
    }
    const dot = document.getElementById('recordDotAuto');
    const label = document.getElementById('autoRecordLabel');
    const ring = document.getElementById('countdownRing');
    if (dot) dot.classList.remove('recording');
    if (label) label.textContent = 'Processing...';
    if (ring) {
        ring.style.strokeDashoffset = '163.4';
        ring.classList.remove('warning', 'danger');
    }
}

// ─── Update Progress ──────────────────────────────────────────────────────────
// ─── Update Progress ──────────────────────────────────────────────────────────
function updateProgress(questionNumber) {
    const p = Math.min((questionNumber / 5) * 100, 100);
    if (el.progressBar) el.progressBar.style.width = `${p}%`;
    if (el.progressText) el.progressText.textContent = "Interview in progress";
}

// ─── Voice Recognition ────────────────────────────────────────────────────────
function initSpeechRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
        console.warn('Speech recognition not supported');
        return;
    }
    state.recognition = new SR();
    state.recognition.continuous = true;
    state.recognition.interimResults = true;
    state.recognition.lang = 'en-US';
    state.recognition.maxAlternatives = 1;

    state.recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
        }
        if (el.answerInput) el.answerInput.value = transcript;
        if (el.sendBtn && transcript.length > 3) el.sendBtn.disabled = false;
    };

    state.recognition.onstart = () => {
        state.isRecording = true;
        isListening = true;
        if (el.topMicIndicator) el.topMicIndicator.classList.add('mic-active');
        if (el.videoRecordingPulse) el.videoRecordingPulse.classList.remove('hidden');
        setAriaState('listening');
    };

    state.recognition.onend = () => {
        state.isRecording = false;
        isListening = false;
        if (el.topMicIndicator) el.topMicIndicator.classList.remove('mic-active');
        if (el.videoRecordingPulse) el.videoRecordingPulse.classList.add('hidden');
    };

    state.recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === "network") {
            console.warn("Speech API unavailable. Continuing...");
            return;
        }
        if (event.error === "aborted") {
            return;
        }
        if (event.error === "not-allowed") {
            showToast("Microphone access denied.", '⚠️');
            stopCountdown();
        }
    };
}

// ─── API Calls ────────────────────────────────────────────────────────────────
async function startInterview(formData) {
    const response = await fetch('/api/interviews/start', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData),
    });
    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to start interview');
    }
    return response.json();
}

async function sendAnswer(sessionId, answer) {
    const response = await fetch('/api/interviews/answer', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ sessionId, answer }),
    });
    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to send answer');
    }
    return response.json();
}

async function evaluateInterview(sessionId) {
    const response = await fetch('/api/interviews/evaluate', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ sessionId }),
    });
    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to evaluate');
    }
    return response.json();
}

// ─── Evaluating Loader ────────────────────────────────────────────────────────
function runEvalSteps() {
    const steps = ['evalStep1', 'evalStep2', 'evalStep3', 'evalStep4'];
    let i = 0;
    const interval = setInterval(() => {
        if (i > 0) document.getElementById(steps[i - 1]).classList.replace('active', 'done');
        if (i < steps.length) {
            document.getElementById(steps[i]).classList.add('active');
        }
        i++;
        if (i > steps.length) clearInterval(interval);
    }, 1000);
}

// ─── Results Rendering ────────────────────────────────────────────────────────
async function loadHistory() {
    const token = localStorage.getItem("token");
    if (!token) {
        showToast('Please login to view history.', '⚠️');
        return;
    }
    try {
        const response = await fetch("/api/interviews/history", {
            headers: { Authorization: "Bearer " + token }
        });
        if (!response.ok) throw new Error('Failed to fetch history');
        const interviews = await response.json();

        if (!el.historyContainer) return;
        el.historyContainer.innerHTML = '';

        if (interviews.length === 0) {
            el.historyContainer.innerHTML = '<p>No past interviews found.</p>';
            return;
        }

        interviews.forEach(interview => {
            el.historyContainer.innerHTML += `
            <div class="result-card" style="padding:20px; border-radius:12px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); display:flex; flex-direction:column; gap:10px;">
                <h3 style="color:#fff; margin:0;">${interview.jobTitle}</h3>
                <p style="color:#aaa; font-size:14px; margin:0;">Score: <strong style="color:#6366f1;">${interview.score || 'N/A'}</strong></p>
                <p style="color:#888; font-size:12px; margin:0;">${new Date(interview.createdAt).toLocaleDateString()}</p>
                ${interview.score ? `<a href="/api/interviews/${interview._id}/report?token=${token}" target="_blank" style="color:#06b6d4; text-decoration:none; font-size:14px; margin-top:5px;">📄 Download Report</a>` : ''}
            </div>
            `;
        });
    } catch (err) {
        console.error(err);
        showToast(err.message, '⚠️');
    }
}



function renderResults(evaluation) {

    // Score ring animation with SVG gradient
    const svg = el.scoreRingProgress.closest('svg');
    let defs = svg.querySelector('defs');
    if (!defs) {
        defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        const grad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
        grad.id = 'scoreGradient';
        grad.setAttribute('x1', '0%'); grad.setAttribute('y1', '0%');
        grad.setAttribute('x2', '100%'); grad.setAttribute('y2', '0%');
        const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stop1.setAttribute('offset', '0%'); stop1.setAttribute('stop-color', '#6366f1');
        const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stop2.setAttribute('offset', '100%'); stop2.setAttribute('stop-color', '#06b6d4');
        grad.appendChild(stop1); grad.appendChild(stop2);
        defs.appendChild(grad); svg.appendChild(defs);
    }

    // Animate score number
    const targetScore = evaluation.overallScore;
    const circumference = 2 * Math.PI * 85;
    let current = 0;
    const increment = targetScore / 80;
    const timer = setInterval(() => {
        current = Math.min(current + increment, targetScore);
        el.scoreNumber.textContent = Math.floor(current);
        const offset = circumference - (current / 100) * circumference;
        el.scoreRingProgress.style.strokeDashoffset = offset;
        el.scoreRingProgress.style.strokeDasharray = circumference;
        if (current >= targetScore) clearInterval(timer);
    }, 25);

    el.scoreGrade.textContent = evaluation.grade;

    // Verdict badge
    el.verdictBadge.textContent = evaluation.verdict.replace(/_/g, ' ');
    const verdictClasses = {
        'EXCELLENT': 'excellent', 'STRONG': 'excellent',
        'GOOD': 'good', 'AVERAGE': 'average',
        'BELOW_AVERAGE': 'poor', 'POOR': 'poor',
    };
    el.verdictBadge.className = 'verdict-badge ' + (verdictClasses[evaluation.verdict] || '');

    el.recommendationBadge.textContent = '📋 ' + (evaluation.recommendation || '').replace(/_/g, ' ');
    el.scoreSummary.textContent = evaluation.summary;
    el.metaDuration.textContent = '⏱️ ' + (evaluation.interviewDuration || 'N/A');
    el.resultsSubtitle.textContent = `Interview completed · Score: ${evaluation.overallScore}/100`;

    // Category bars
    const cats = evaluation.categories;
    const catNames = {
        technicalKnowledge: 'Technical Knowledge',
        problemSolving: 'Problem Solving',
        communication: 'Communication',
        projectExperience: 'Project Experience',
        systemDesign: 'System Design'
    };;
    el.categoryBars.innerHTML = '';
    Object.entries(cats).forEach(([key, val]) => {
        const row = document.createElement('div');
        row.className = 'cat-row';
        row.innerHTML = `
      <span class="cat-name">${catNames[key] || key}</span>
      <div class="cat-track"><div class="cat-fill" style="--score:${val.score}"></div></div>
      <span class="cat-score">${val.score}</span>
    `;
        el.categoryBars.appendChild(row);
        // Trigger animation
        setTimeout(() => {
            const fill = row.querySelector('.cat-fill');
            fill.style.transform = `scaleX(${val.score / 100})`;
        }, 200);
    });

    // Strengths
    console.log('STRENGTHS:', JSON.stringify(evaluation.strengths));
    console.log('AREAS:', JSON.stringify(evaluation.areasForImprovement));
    el.strengthList.innerHTML = (evaluation.strengths || []).map(s => `<li><strong>${s.title}</strong><p>${s.description}</p></li>`).join('');

    // Improvements
    el.improvementList.innerHTML = (evaluation.areasForImprovement || []).map(a => `<li><strong>${a.title}</strong><p>${a.description}</p></li>`).join('');

    // Feedback
    el.detailedFeedback.textContent = evaluation.detailedFeedback;

    // Study chips
    el.studyChips.innerHTML = (evaluation.studyRecommendations || []).map(t =>
        `<span class="study-chip">📖 ${t}</span>`
    ).join('');
}

// ─── Mic Test Flow ────────────────────────────────────────────────────────────
function handleMicTest() {
    if (!state.recognition) {
        showToast('Speech recognition not supported in this browser.', '⚠️');
        return;
    }

    el.startMicTestBtn.textContent = 'Listening...';
    el.startMicTestBtn.disabled = true;
    el.testVisualizer.innerHTML = Array(8).fill('<div class="test-viz-bar" style="height: 4px;"></div>').join('');

    // Fake viz animation
    const vizInterval = setInterval(() => {
        if (el.testVisualizer) {
            const bars = el.testVisualizer.querySelectorAll('.test-viz-bar');
            bars.forEach(b => b.style.height = `${Math.random() * 24 + 4}px`);
        }
    }, 100);

    const onResultFn = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
        }
        if (transcript.toLowerCase().includes('microphone') || transcript.length > 10) {
            clearInterval(vizInterval);
            state.recognition.stop();
            el.testResult.classList.remove('hidden');
            el.startMicTestBtn.classList.add('hidden');
            el.testVisualizer.innerHTML = '';
            el.proceedToInterviewBtn.disabled = false;
        }
    };

    // Temp override
    const oldOnResult = state.recognition.onresult;
    state.recognition.onresult = onResultFn;

    const timeout = setTimeout(() => {
        clearInterval(vizInterval);
        state.recognition.stop();
        el.startMicTestBtn.textContent = 'Try Again';
        el.startMicTestBtn.disabled = false;
        el.testVisualizer.innerHTML = '';
        showToast('Could not hear the phrase clearly. Try again.', '⚠️');
    }, 6000);

    const oldOnEnd = state.recognition.onend;
    state.recognition.onend = () => {
        clearTimeout(timeout);
        state.isRecording = false;
        isListening = false;
        state.recognition.onresult = oldOnResult;
        state.recognition.onend = oldOnEnd;
    };

    if (!isListening) {
        state.recognition.start();
    }
}

// ─── Main Interview Flow ──────────────────────────────────────────────────────
async function handleSendAnswer() {
    const answer = el.answerInput ? el.answerInput.value.trim() : '';
    if (!answer || !state.sessionId) return;

    if (el.bigQuestionText) el.bigQuestionText.textContent = "Processing answer...";
    if (el.answerInput) el.answerInput.value = '';
    disableInput();
    showTyping(true);

    try {
        const data = await sendAnswer(state.sessionId, answer);
        showTyping(false);

        const reply = data.message || '';
        if (reply) addMessage('interviewer', reply);
        updateProgress(data.questionNumber);
        if (reply) speak(reply);
        else if (!data.isComplete) startCountdown(); // restart countdown if no message

        if (data.isComplete) {
            state.isInterviewComplete = true;
            stopTimer();
            stopWebcam();
            disableInput();
            if (state.synthesis) state.synthesis.cancel(); // Stop ARIA from speaking while analyzing
            if (el.bigQuestionText) el.bigQuestionText.textContent = 'Interview complete. Generating your report...';
            showToast('Interview complete! Generating your report...', '🎉', 4000);

            setTimeout(async () => {
                showSection('evaluatingSection');
                runEvalSteps();

                try {
                    const evalData = await evaluateInterview(state.sessionId);
                    setTimeout(() => {
                        showSection('resultsSection');
                        renderResults(evalData.evaluation);
                    }, 4500);
                } catch (e) {
                    showToast('Evaluation error: ' + e.message, '❌');
                    showSection('resultsSection');
                }
            }, 2500);
        }
    } catch (err) {
        showTyping(false);
        setAriaState('listening');
        enableInput();
        showToast('Error: ' + err.message, '❌');
    }
}

// ─── Theme Toggling ───────────────────────────────────────────────────────────
function initTheme() {
    const isLightMode = localStorage.getItem('theme') === 'light';
    if (isLightMode) {
        document.body.classList.add('light-mode');
        if (el.themeToggleBtn) el.themeToggleBtn.textContent = '🌙';
    } else {
        document.body.classList.remove('light-mode');
        if (el.themeToggleBtn) el.themeToggleBtn.textContent = '☀️';
    }
}

// ─── Event Listeners ──────────────────────────────────────────────────────────
function bindEvents() {
    // Theme toggle
    if (el.themeToggleBtn) {
        el.themeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            const isLight = document.body.classList.contains('light-mode');
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
            el.themeToggleBtn.textContent = isLight ? '🌙' : '☀️';
        });
    }

    // Hero → Setup
    el.startInterviewBtn.addEventListener('click', () => {
        showSection('setupSection');
    });
    el.learnMoreBtn.addEventListener('click', () => {
        const featSec = document.getElementById('features');
        featSec.classList.remove('hidden');
        setTimeout(() => {
            featSec.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    });
    $('navHome').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('features').classList.add('hidden');
        showSection('heroSection');
        setTimeout(() => {
            el.heroSection.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    });

    const navFeatures = document.querySelector('a[href="#features"]');
    if (navFeatures) {
        navFeatures.addEventListener('click', (e) => {
            e.preventDefault();
            showSection('heroSection'); // go back to hero first
            const featSec = document.getElementById('features');
            featSec.classList.remove('hidden');
            setTimeout(() => {
                featSec.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        });
    }

    // Form multi-step
    $('nextToStep2').addEventListener('click', () => {
        if (validateStep1()) goToStep(2);
    });
    $('backToStep1').addEventListener('click', () => goToStep(1));
    $('nextToStep3').addEventListener('click', () => {
        if (validateStep2()) { populateReview(); goToStep(3); }
    });
    $('backToStep2').addEventListener('click', () => goToStep(2));

    // Form submit
    let savedFormData = null;

    el.interviewForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const launchBtn = $('launchBtn');
        launchBtn.disabled = true;
        launchBtn.querySelector('span:nth-child(2)').textContent = 'Processing...';

        savedFormData = {
            candidateName: el.candidateName.value.trim(),
            experience: el.experience.value,
            projects: el.projects.value.trim(),
            jobTitle: el.jobTitle.value.trim(),
            jobDescription: el.jobDescription.value.trim(),
            requiredSkills: el.requiredSkills.value.trim(),
        };

        showSection('cameraTestSection');
        startCameraTest();

        launchBtn.disabled = false;
        launchBtn.querySelector('span:nth-child(2)').textContent = 'Launch Interview with ARIA';
    });

    if (el.startMicTestBtn) el.startMicTestBtn.addEventListener('click', handleMicTest);

    // Navigation inside Pre-checks
    if (el.backToSetupFromCamBtn) el.backToSetupFromCamBtn.addEventListener('click', () => {
        stopCameraTest(); // Stop camera when going back to setup
        showSection('setupSection');
    });

    if (el.proceedToMicBtn) el.proceedToMicBtn.addEventListener('click', () => {
        stopCameraTest(); // Stop camera before proceeding to mic test
        showSection('deviceTestSection');
    });

    if (el.backToCamBtn) el.backToCamBtn.addEventListener('click', () => {
        showSection('cameraTestSection');
        startCameraTest();
    });

    // Skip microphone test – directly proceed to interview
    if (el.skipMicTestBtn) el.skipMicTestBtn.addEventListener('click', () => {
        // Stop any camera streams and move straight to interview flow
        stopCameraTest();
        // Mimic proceeding to interview button click
        if (el.proceedToInterviewBtn) el.proceedToInterviewBtn.click();
    });

    if (el.proceedToInterviewBtn) el.proceedToInterviewBtn.addEventListener('click', async () => {
        if (!savedFormData) return;
        try {
            stopCameraTest(); // Ensure camera is stopped before starting interview
            showSection('interviewSection');
            if (el.infoRole) el.infoRole.textContent = savedFormData.jobTitle;
            if (el.infoCandidate) el.infoCandidate.textContent = savedFormData.candidateName;

            startTimer();
            startWebcam();

            if (el.bigQuestionText) el.bigQuestionText.textContent = "Connecting to ARIA...";

            const data = await startInterview(savedFormData);
            state.sessionId = data.sessionId;
            state.questionNumber = 1;

            const openingMsg = data.message || '';
            addMessage('interviewer', openingMsg);
            updateProgress(1);
            if (openingMsg) speak(openingMsg);
            else startCountdown(); // no message, start countdown directly

        } catch (err) {
            showToast('Failed to start: ' + err.message, '❌', 5000);
            showSection('setupSection');
        }
    });

    // Send answer
    if (el.sendBtn) el.sendBtn.addEventListener('click', handleSendAnswer);
    if (el.answerInput) el.answerInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendAnswer();
        }
    });

    // Mic button removed - now auto-recording with countdown

    // Mute toggle
    el.muteBtn.addEventListener('click', () => {
        state.isMuted = !state.isMuted;
        el.muteBtn.textContent = state.isMuted ? '🔇' : '🔊';
        if (state.isMuted && state.synthesis) state.synthesis.cancel();
        showToast(state.isMuted ? 'Voice muted' : 'Voice enabled', state.isMuted ? '🔇' : '🔊', 2000);
    });

    // Results actions
    el.retakeBtn.addEventListener('click', () => {
        resetState();
        goToStep(1);
        showSection('setupSection');
    });
    el.newInterviewBtn.addEventListener('click', () => {
        resetState();
        el.interviewForm.reset();
        goToStep(1);
        showSection('setupSection');
    });

    // Navbar scroll
    window.addEventListener('scroll', () => {
        document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 20);
    });

    // Feature card delays
    document.querySelectorAll('.feature-card').forEach(card => {
        card.style.setProperty('--delay', card.dataset.delay || 0);
    });
}

function resetState() {
    state.sessionId = null;
    state.questionNumber = 0;
    state.isInterviewComplete = false;
    state.isRecording = false;
    stopCountdown();
    if (state.recognition) try { state.recognition.stop(); } catch (e) { }
    if (state.synthesis) state.synthesis.cancel();
    stopTimer();
    stopWebcam();
    el.chatMessages.innerHTML = `
    <div class="chat-intro">
      <div class="intro-icon">◈</div>
      <p>ARIA is preparing your personalized interview...</p>
    </div>`;
    el.answerInput.value = '';
    el.answerInput.placeholder = 'Type your answer here... or click the mic to speak';
    el.progressBar.style.width = '10%';
    el.progressText.textContent = 'Interview in progress';
    el.infoDuration.textContent = '00:00';
    setAriaState('ready');

    // Reset eval steps
    ['evalStep1', 'evalStep2', 'evalStep3', 'evalStep4'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.className = 'eval-step';
    });
}

// ─── Intersection Observer for feature cards ──────────────────────────────────
function initObservers() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.style.animationPlayState = 'running'; }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.feature-card').forEach(el => {
        el.style.animationPlayState = 'paused';
        observer.observe(el);
    });
}

// ─── App Init ─────────────────────────────────────────────────────────────────
function init() {
    // Force redirect to very top home page on refresh
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    if (window.location.hash) {
        window.history.replaceState('', document.title, window.location.pathname + window.location.search);
    }

    initTheme();
    initParticles(); // Call initParticles which internally calls initParticleArr
    animateCounters();
    bindEvents();
    initSpeechRecognition();
    initObservers();
    goToStep(1);

    // Load voices
    if (window.speechSynthesis) {
        speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
    }
}

document.addEventListener('DOMContentLoaded', init);
