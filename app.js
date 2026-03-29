// SFX FORGE — Total Neural Sound Synth (Full i18n Edition)
const translations = {
    en: {
        badge: "Develop by Youssef Ramy",
        tagline: "Neural Sound Synthesis Engine // Ultra Fidelity",
        label_prompt: "Acoustic Signal Description",
        placeholder_prompt: "e.g. A heavy chrome sphere hitting a wet pavement...",
        label_presets: "Audio Presets",
        label_duration: "Temporal Scale (s)",
        label_auto: "Auto-Duration",
        label_influence: "Prompt Influence Magnitude",
        btn_generate: "GENERATE SFX",
        btn_processing: "PROCESSING SIGNAL...",
        empty_state: "Signal Buffer Empty",
        awaiting: "Awaiting Audio Command ... System Ready",
        dl_btn: "DOWNLOAD AUDIO",
        footer: "SFX FORGE // V7.1.0 // TOTAL SYNTH LAB",
        status_no_api: "Invalid API key. Verify credentials.",
        status_no_prompt: "Input required. Describe the audio signature.",
        status_error: "GEN FAILED: ",
        status_permission: "Missing Permissions: Enable 'Sound Effects' in ElevenLabs API settings.",
        presets: [
            "Cinematic explosion with debris blast",
            "Futuristic pulse laser blast effect",
            "Deep suspenseful heartbeat in a stone hall",
            "Heavy thunderstorm rain on a metallic roof",
            "Crystal glass shattering on marble floor",
            "Level up jingle with sparkling chimes",
            "Digital glitch stutter system failure",
            "Heavy wooden door creaking and slamming"
        ]
    },
    ar: {
        badge: "تطوير : يوسف رامي",
        tagline: "محرك توليد الأصوات العصبية // دقة احترافية فائقة",
        label_prompt: "وصف الإشارة الصوتية (الأكوستيك)",
        placeholder_prompt: "مثال: كرة من الكروم تسقط على رصيف مبلل...",
        label_presets: "اقتراحات ونماذج صوتية جاهزة",
        label_duration: "المقياس الزمني للمقطع (ثواني)",
        label_auto: "ضبط التوقيت التلقائي العصبي",
        label_influence: "حجم تأثير الوصف على الصوت",
        btn_generate: "توليد الإشارة الصوتية",
        btn_processing: "جاري معالجة الإشارة...",
        empty_state: "ذاكرة الإشارات الصوتية فارغة",
        awaiting: "في انتظار الأوامر الصوتية ... النظام جاهز",
        dl_btn: "تحميل المقطع الصوتي",
        footer: "مصهر الأصوات // إصدار 7.1.0 // معمل التوليد الكامل",
        status_no_api: "مفتاح API غير صالح. تأكد من البيانات.",
        status_no_prompt: "الوصف مطلوب. صف بصمة الصوت التي تريدها.",
        status_error: "بادر النظام بالرفض: ",
        status_permission: "صلاحيات ناقصة: فعل خيار 'Sound Effects' في حساب ElevenLabs الخاص بك.",
        presets: [
            "انفجار سينمائي ضخم مع تساقط حطام",
            "نبضات ليزر مستقبلي مع صدى رقمي",
            "ضربات قلب غامضة في قاعة حجرية صامتة",
            "عاصفة رعدية قوية ومطر يسقط على سقف معدني",
            "تحطم زجاج كريستالي على أرضية رخامية",
            "نغمة المستوى التالي مع رنين سحري",
            "خطأ رقمي (جليتش) مع تقطع في النظام",
            "باب خشبي ثقيل يصر ببطء ثم ينغلق بقوة"
        ]
    }
};

// State Manager
let API_KEY = 'sk_794276d916fd371bc824d5ca4c1b6b52f59bc46c88c57130';
let autoDur = true;
let audioCtx = null;
const sounds = [];

function getStored(key, def) { return localStorage.getItem(key) || def; }

function setLanguage(lang) {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    localStorage.setItem('sfx-forge-lang', lang);
    
    // 1. Update Static UI Elements (data-i18n)
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang][key]) {
            if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
                el.placeholder = translations[lang][key];
            } else {
                el.innerText = translations[lang][key];
            }
        }
    });

    // 2. Update Dynamic Presets List
    const presetsGrid = document.getElementById('presetsGrid');
    if (presetsGrid) {
        presetsGrid.innerHTML = '';
        translations[lang].presets.forEach(text => {
            const btn = document.createElement('button');
            btn.className = 'sug-chip';
            btn.textContent = text;
            btn.onclick = () => setSuggestion(btn);
            presetsGrid.appendChild(btn);
        });
    }

    // 3. Update Custom UI Elements
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) themeBtn.title = lang === 'ar' ? 'تبديل المظهر' : 'Toggle Theme Mode';
    document.getElementById('langToggle').classList.toggle('active', lang === 'ar');
    
    console.log(`SFX FORGE: Language synchronization complete (${lang.toUpperCase()})`);
}

function toggleLanguage() {
    const next = getStored('sfx-forge-lang', 'en') === 'en' ? 'ar' : 'en';
    setLanguage(next);
}

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sfx-forge-theme', theme);
    document.getElementById('themeIcon').textContent = theme === 'dark' ? '☀️' : '🌙';
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
}

// Initialize Logic
document.addEventListener('DOMContentLoaded', () => {
    const lang = getStored('sfx-forge-lang', 'en');
    const theme = getStored('sfx-forge-theme', 'light');
    setLanguage(lang);
    setTheme(theme);
    toggleAutoDur(true);
});

// Sound Core Logic
function toggleAutoDur(init = false) {
    if (!init) autoDur = !autoDur;
    const toggle = document.getElementById('autoDurToggle');
    toggle.classList.toggle('active', autoDur);
    document.getElementById('durSliderWrap').style.opacity = autoDur ? '0.3' : '1';
    document.getElementById('durationSlider').disabled = autoDur;
}

function updateSliderVal(id, vid) {
    const val = parseFloat(document.getElementById(id).value);
    document.getElementById(vid).textContent = id.includes('duration') ? val.toFixed(1) + 's' : val.toFixed(2);
}

function setSuggestion(el) {
    const input = document.getElementById('promptInput');
    input.value = el.textContent.trim();
    input.focus();
}

function showStatus(msg, type) {
    const el = document.getElementById('statusMsg');
    el.innerText = msg;
    el.className = 'status-msg ' + type;
    el.style.display = msg ? 'block' : 'none';
}

function setLoading(loading) {
    const btn = document.getElementById('genBtn');
    const lang = getStored('sfx-forge-lang', 'en');
    btn.disabled = loading;
    document.getElementById('spinner').style.display = loading ? 'block' : 'none';
    document.getElementById('btnText').innerText = loading ? translations[lang].btn_processing : translations[lang].btn_generate;
}

async function generate() {
    const lang = getStored('sfx-forge-lang', 'en');
    const prompt = document.getElementById('promptInput').value.trim();
    if (!prompt) return showStatus(translations[lang].status_no_prompt, 'error');
    if (!API_KEY) return showStatus(translations[lang].status_no_api, 'error');

    showStatus('', '');
    setLoading(true);

    try {
        const response = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'xi-api-key': API_KEY },
            body: JSON.stringify({
                text: prompt,
                prompt_influence: parseFloat(document.getElementById('influenceSlider').value),
                duration_seconds: autoDur ? undefined : parseFloat(document.getElementById('durationSlider').value)
            })
        });

        if (!response.ok) {
            const err = await response.json();
            if (err?.detail?.status === 'missing_permissions') throw new Error(translations[lang].status_permission);
            throw new Error(err?.detail?.message || `Error ${response.status}`);
        }

        const buffer = await response.arrayBuffer();
        addSoundCard(prompt, buffer);
    } catch (e) {
        showStatus(e.message, 'error');
    } finally {
        setLoading(false);
    }
}

function getAudioContext() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
}

async function addSoundCard(prompt, buffer) {
    const lang = getStored('sfx-forge-lang', 'en');
    if (document.getElementById('emptyState')) document.getElementById('emptyState').style.display = 'none';

    const ctx = getAudioContext();
    const audioBuffer = await ctx.decodeAudioData(buffer.slice(0));
    const id = 'sfx_' + Date.now();
    const card = document.createElement('div');
    card.className = 'sound-card';
    card.id = id;
    
    card.innerHTML = `
        <div class="card-prompt">${lang === 'ar' ? 'الوصف' : 'TRACE'} // <span>${prompt.slice(0, 100)}...</span></div>
        <canvas class="waveform-canvas" id="canvas_${id}"></canvas>
        <div class="playback-row">
            <button class="play-btn" onclick="togglePlay('${id}')"><svg viewBox="0 0 16 16" id="icon_${id}"><polygon points="3,2 13,8 3,14"/></svg></button>
            <div class="progress-track" onclick="seekTo(event,'${id}')"><div class="progress-fill" id="progress_${id}"></div></div>
            <span class="time-label" id="time_${id}">0:00 / ${formatTime(audioBuffer.duration)}</span>
            <button class="dl-btn" onclick="download('${id}')">${translations[lang].dl_btn}</button>
        </div>
    `;

    document.getElementById('results').prepend(card);
    sounds[id] = { buffer: audioBuffer, raw: buffer, playing: false, offset: 0 };
    drawWaveform(id, audioBuffer);
}

function drawWaveform(id, audioBuffer) {
    const canvas = document.getElementById('canvas_' + id);
    const ctx = canvas.getContext('2d');
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    canvas.width = W; canvas.height = H;
    const data = audioBuffer.getChannelData(0);
    const step = Math.ceil(data.length / W);
    ctx.fillStyle = document.documentElement.getAttribute('data-theme') === 'dark' ? '#00f2ff' : '#007aff';
    for (let i = 0; i < W; i += 3) {
        let max = 0;
        for (let j = 0; j < step; j++) {
            const v = Math.abs(data[i * step + j] || 0);
            if (v > max) max = v;
        }
        ctx.fillRect(i, (H - (max * H)) / 2, 2, max * H);
    }
}

function togglePlay(id) {
    const s = sounds[id];
    const ctx = getAudioContext();
    if (s.playing) {
        if (s.src) s.src.stop();
        s.playing = false;
        clearInterval(s.timer);
    } else {
        const src = ctx.createBufferSource();
        src.buffer = s.buffer;
        src.connect(ctx.destination);
        src.start(0, s.offset);
        s.src = src; s.playing = true; s.startT = ctx.currentTime - s.offset;
        s.timer = setInterval(() => {
            const elapsed = ctx.currentTime - s.startT;
            if (elapsed >= s.buffer.duration) { clearInterval(s.timer); s.playing = false; s.offset = 0; updateP(id, 0); return; }
            updateP(id, (elapsed / s.buffer.duration) * 100);
        }, 50);
        src.onended = () => { if (s.playing) { s.playing = false; s.offset = 0; updateP(id, 0); togglePlayIcon(id, false); } };
    }
    togglePlayIcon(id, s.playing);
}

function togglePlayIcon(id, p) {
    const icon = document.getElementById('icon_'+id);
    if (icon) icon.innerHTML = p ? '<rect x="3" y="2" width="4" height="12"/><rect x="9" y="2" width="4" height="12"/>' : '<polygon points="3,2 13,8 3,14"/>';
}

function updateP(id, p) { document.getElementById('progress_'+id).style.width = p + '%'; }
function formatTime(s) { return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`; }
function download(id) {
    const blob = new Blob([sounds[id].raw], { type: 'audio/mpeg' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `SFX_FORGE_${id}.mp3`; a.click();
}
