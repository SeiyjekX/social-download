/* ==============================================
   🚀 app.js — Social Downloader
   คอมเมนต์ภาษาไทย Gen Z สุดๆ 555+
   เขียนด้วยความรัก คาเฟอีน และ deadline
   ============================================== */

'use strict';

// ============================================================
// CONFIG — ค่าคงที่ต่างๆ อย่าเปลี่ยนถ้าไม่รู้จริงๆ นะจ๊ะ
// ============================================================
const BG_MUSIC_ID = 'mZueJzG9dD0';
const TIKWM_API = 'https://www.tikwm.com/api/';
const COBALT_API = 'https://api.cobalt.tools/';
const NOEMBED_API = 'https://noembed.com/embed?url=';
const FALLBACK_COVER = 'https://placehold.co/640x360/1a1a2e/7c3aed?text=No+Preview';

// ============================================================
// STATE — ข้อมูล global ของ app เราเก็บไว้ที่นี่
// ============================================================
const state = {
    theme: localStorage.getItem('sd-theme') || 'dark',  // dark/light
    lang: localStorage.getItem('sd-lang') || 'th',    // th/en
    page: 'home',          // หน้า active ปัจจุบัน
    musicReady: false,       // YouTube IFrame player ready แล้วรึยัง
    pendingPlay: false,       // user กด agree ก่อน player ready จะได้ play ทีหลัง
    musicPlaying: false,       // เพลงกำลังเล่นอยู่รึเปล่า
    ytPlayer: null,        // instance ของ YT.Player
    dlData: {},          // เก็บ download URLs ต่อ platform { platform: { normal, hd, '4k' } }
    selectedQuality: {},  // เก็บ quality ที่ user เลือกไว้ต่อ platform เพื่อ download
};

// ============================================================
// TRANSLATIONS — คำแปล TH/EN ครบทุก key ที่ใช้ใน UI
// ============================================================
const LANGS = {
    th: {
        'badge': 'ไม่มีลายน้ำ • ฟรี • ไม่ต้องลงทะเบียน',
        'home.title': 'โหลดวิดีโอ<br/><span style="background:linear-gradient(135deg,var(--accent),var(--accent2));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">ไม่มีลายน้ำ</span>',
        'home.sub': 'เลือก platform ที่อยากโหลดได้เลย 👇',
        'home.note': 'ใช้ API สาธารณะ รองรับการโหลดแบบไม่มีลายน้ำ',
        'card.ig': 'Reels · Stories · Posts',
        'card.fb': 'Videos · Reels',
        'card.tt': 'Videos · Slideshows',
        'card.yt': 'Videos · Shorts',
        'back': '← กลับหน้าหลัก',
        'dl.ig.title': 'Instagram Downloader',
        'dl.ig.sub': 'Reels, Stories, Posts — ไม่มีลายน้ำ',
        'dl.fb.title': 'Facebook Downloader',
        'dl.fb.sub': 'Videos & Reels — ไม่มีลายน้ำ',
        'dl.tt.title': 'TikTok Downloader',
        'dl.tt.sub': 'Videos & Slideshows — ไม่มีลายน้ำ',
        'dl.yt.title': 'YouTube Downloader',
        'dl.yt.sub': 'Videos & Shorts — รองรับ 4K',
        'input.placeholder': 'วางลิงก์วิดีโอที่นี่...',
        'dl.btn': 'โหลดเลย!',
        'dl.another': 'โหลดวิดีโออื่น',
        'ql.label': 'เลือกคุณภาพ',
        'ql.normal': 'ปกติ',
        'terms.title': 'ข้อตกลงการใช้งาน',
        'terms.sub': 'กรุณาอ่านและยอมรับก่อนใช้งาน',
        'terms.agree': 'ยอมรับ และเริ่มใช้งาน!',
        'terms.t1': 'ใช้งานเพื่อส่วนตัวเท่านั้น ห้ามนำไปขายหรือใช้เชิงพาณิชย์',
        'terms.t2': 'เคารพลิขสิทธิ์เจ้าของผลงาน ไม่นำไปเผยแพร่โดยไม่ได้รับอนุญาต',
        'terms.t3': 'เราไม่เก็บข้อมูลของคุณ ปลอดภัย 100%',
        'terms.t4': 'ผู้ใช้รับผิดชอบการดาวน์โหลดของตนเองทุกกรณี',
        'music.on': 'เพลง',
        'music.off': 'เพลง',
        'lang.label': 'TH',
        'theme.dark': 'Dark',
        'theme.light': 'Light',
        'toast.copied': '📋 คัดลอกลิงก์แล้ว!',
        'toast.pasted': '📋 วางลิงก์แล้ว!',
        'toast.err.url': '⚠️ ลิงก์ไม่ถูกต้อง ลองใหม่',
        'toast.err.fetch': '❌ โหลดไม่ได้ ลองใหม่',
        'toast.err.api': '😭 API งอแงอยู่ ลองอีกครั้งได้เลย',
        'toast.music.on': '🎵 เปิดเพลงแล้ว!',
        'toast.music.off': '🔇 ปิดเพลงแล้ว',
        'toast.dl.start': '⬇️ กำลังโหลด...',
        'loading': 'กำลังดึงข้อมูล...',
    },
    en: {
        'badge': 'No Watermark • Free • No Sign-up',
        'home.title': 'Download Videos<br/><span style="background:linear-gradient(135deg,var(--accent),var(--accent2));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">Without Watermarks</span>',
        'home.sub': 'Choose your platform to get started 👇',
        'home.note': 'Uses public APIs. Watermark-free downloads supported.',
        'card.ig': 'Reels · Stories · Posts',
        'card.fb': 'Videos · Reels',
        'card.tt': 'Videos · Slideshows',
        'card.yt': 'Videos · Shorts',
        'back': '← Back to Home',
        'dl.ig.title': 'Instagram Downloader',
        'dl.ig.sub': 'Reels, Stories, Posts — No Watermark',
        'dl.fb.title': 'Facebook Downloader',
        'dl.fb.sub': 'Videos & Reels — No Watermark',
        'dl.tt.title': 'TikTok Downloader',
        'dl.tt.sub': 'Videos & Slideshows — No Watermark',
        'dl.yt.title': 'YouTube Downloader',
        'dl.yt.sub': 'Videos & Shorts — Supports 4K',
        'input.placeholder': 'Paste video URL here...',
        'dl.btn': 'Download!',
        'dl.another': 'Download Another',
        'ql.label': 'Choose Quality',
        'ql.normal': 'Normal',
        'terms.title': 'Terms of Service',
        'terms.sub': 'Please read and accept before using.',
        'terms.agree': 'I Agree, Let\'s Go!',
        'terms.t1': 'For personal use only. No commercial use.',
        'terms.t2': 'Respect copyright. Do not redistribute without permission.',
        'terms.t3': 'We do not store your data. 100% private.',
        'terms.t4': 'You are responsible for all your own downloads.',
        'music.on': 'Music',
        'music.off': 'Music',
        'lang.label': 'EN',
        'theme.dark': 'Dark',
        'theme.light': 'Light',
        'toast.copied': '📋 Link copied!',
        'toast.pasted': '📋 Link pasted!',
        'toast.err.url': '⚠️ Invalid URL. Please try again.',
        'toast.err.fetch': '❌ Failed to load. Please try again.',
        'toast.err.api': '😭 API timeout. Retry in a moment.',
        'toast.music.on': '🎵 Music playing!',
        'toast.music.off': '🔇 Music paused.',
        'toast.dl.start': '⬇️ Starting download...',
        'loading': 'Fetching video...',
    },
};

// Translation helper — ดึงคำแปลตาม key และ lang ปัจจุบัน
function t(key) {
    return (LANGS[state.lang] && LANGS[state.lang][key]) || key;
}

// ============================================================
// THEME MANAGER — สลับ dark/light ง่ายๆ แบบ Gen Z
// ============================================================
function applyTheme(theme) {
    // เซ็ต attribute ที่ html element แล้ว CSS var จะเปลี่ยนเองเลย
    document.documentElement.setAttribute('data-theme', theme);
    state.theme = theme;
    localStorage.setItem('sd-theme', theme);
    const icon = document.getElementById('theme-icon');
    const label = document.getElementById('theme-label');
    if (theme === 'dark') {
        icon.className = 'fa-solid fa-moon';
        if (label) label.textContent = t('theme.dark');
    } else {
        icon.className = 'fa-solid fa-sun';
        if (label) label.textContent = t('theme.light');
    }
}

function toggleTheme() {
    // สลับธีม แล้วก็บันทึกไว้ด้วย
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
}

// ============================================================
// I18N — ระบบแปลภาษา TH/EN
// ============================================================
function applyLang() {
    const lang = state.lang;
    // อัปเดต element ที่มี data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const val = t(key);
        if (val) el.innerHTML = val; // ใช้ innerHTML เพราะบาง key มี HTML tag
    });
    // อัปเดต placeholder ของ input
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        el.placeholder = t(key);
    });
    // อัปเดต Terms Modal content
    updateTermsModal();
    // อัปเดต html lang attribute
    document.documentElement.lang = lang === 'th' ? 'th' : 'en';
    // อัปเดต language button label
    const langLabel = document.getElementById('lang-label');
    if (langLabel) langLabel.textContent = lang === 'th' ? 'TH' : 'EN';
    // อัปเดต theme label ด้วย
    applyTheme(state.theme);
}

function updateTermsModal() {
    // อัปเดตข้อความใน modal terms ให้ตรงกับภาษา
    const els = {
        title: document.getElementById('terms-title'),
        sub: document.getElementById('terms-sub'),
        agree: document.getElementById('terms-agree-text'),
        list: document.getElementById('terms-list'),
    };
    if (els.title) els.title.textContent = t('terms.title');
    if (els.sub) els.sub.textContent = t('terms.sub');
    if (els.agree) els.agree.textContent = t('terms.agree');
    if (els.list) {
        els.list.innerHTML = [
            `<li class="flex items-start gap-3"><i class="fa-solid fa-shield-halved mt-0.5" style="color:var(--accent)"></i><span>${t('terms.t1')}</span></li>`,
            `<li class="flex items-start gap-3"><i class="fa-solid fa-copyright mt-0.5" style="color:var(--accent)"></i><span>${t('terms.t2')}</span></li>`,
            `<li class="flex items-start gap-3"><i class="fa-solid fa-user-secret mt-0.5" style="color:var(--accent)"></i><span>${t('terms.t3')}</span></li>`,
            `<li class="flex items-start gap-3"><i class="fa-solid fa-gavel mt-0.5" style="color:var(--accent)"></i><span>${t('terms.t4')}</span></li>`,
        ].join('');
    }
}

function toggleLang() {
    // สลับภาษา แล้วบันทึก
    state.lang = state.lang === 'th' ? 'en' : 'th';
    localStorage.setItem('sd-lang', state.lang);
    applyLang();
}

// ============================================================
// ROUTER — hash-based routing แบบ SPA เด้อ
// ============================================================
const PAGES = ['home', 'instagram', 'facebook', 'tiktok', 'youtube'];

function navigate(page) {
    // ซ่อนทุกหน้าก่อน แล้วค่อยเปิดหน้าที่ต้องการ
    PAGES.forEach(p => {
        const el = document.getElementById('page-' + p);
        if (el) el.classList.add('hidden');
    });
    const target = document.getElementById('page-' + page);
    if (target) {
        target.classList.remove('hidden');
        // scroll ขึ้นข้างบนเลยจ้า
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    state.page = page;
    // เปลี่ยน hash โดยไม่ trigger hashchange อีกรอบ
    history.replaceState(null, '', page === 'home' ? '#' : '#' + page);
}

function handleHash() {
    // อ่าน hash แล้ว navigate ไปถูกหน้า
    const hash = location.hash.replace('#', '') || 'home';
    const page = PAGES.includes(hash) ? hash : 'home';
    navigate(page);
}

// ============================================================
// MUSIC PLAYER — YouTube IFrame API สำหรับเปิดเพลง bg
// ============================================================

// YouTube IFrame API จะ call function นี้เมื่อ API โหลดเสร็จ
// ชื่อต้องเป็น onYouTubeIframeAPIReady ถึงจะ work นะจ๊ะ
window.onYouTubeIframeAPIReady = function () {
    // สร้าง player แบบซ่อน ขนาด 1x1 ออกนอกจอ
    state.ytPlayer = new YT.Player('yt-player', {
        height: '1',
        width: '1',
        videoId: BG_MUSIC_ID,
        playerVars: {
            autoplay: 0,        // ยังไม่ play ตอนนี้ รอ user agree ก่อน
            loop: 1,        // loop ตลอดเลยจ้า
            playlist: BG_MUSIC_ID, // จำเป็นสำหรับ loop
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            rel: 0,
        },
        events: {
            onReady: (e) => {
                state.musicReady = true;
                e.target.setVolume(75);  // เพิ่ม volume ให้ได้ยินชัดขึ้น 555
                // ถ้า user กด agree ก่อน player ready ก็ play เลย
                if (state.pendingPlay) {
                    e.target.playVideo();
                }
            },
            onStateChange: (e) => {
                // ติดตามสถานะเพลงเพื่ออัปเดต UI
                state.musicPlaying = e.data === YT.PlayerState.PLAYING;
                updateMusicBtn();
                // ถ้าเพลงจบ loop ใหม่เลย (backup ของ loop parameter)
                if (e.data === YT.PlayerState.ENDED) {
                    e.target.playVideo();
                }
            },
            onError: () => {
                // เพลงเปิดไม่ได้ก็ไม่เป็นไร ชีวิตต้องดำเนินต่อ
                console.warn('🎵 Background music unavailable');
            },
        },
    });
};

function startMusic() {
    // User กด agree → ดนตรีบรรเลง!
    if (state.musicReady && state.ytPlayer) {
        state.ytPlayer.playVideo();
    } else {
        // Player ยังไม่ ready รอไว้ก่อน เดี๋ยว onReady จะ handle
        state.pendingPlay = true;
    }
}

function toggleMusic() {
    // กด toggle เพลง on/off
    if (!state.ytPlayer) return;
    if (state.musicPlaying) {
        state.ytPlayer.pauseVideo();
        showToast(t('toast.music.off'), 'info');
    } else {
        state.ytPlayer.playVideo();
        showToast(t('toast.music.on'), 'ok');
    }
}

function updateMusicBtn() {
    // อัปเดต UI ของ music button ตามสถานะเพลง
    const btn = document.getElementById('btn-music');
    const icon = document.getElementById('music-icon');
    const bars = document.getElementById('music-bars');
    if (!btn) return;
    if (state.musicPlaying) {
        btn.classList.add('music-active');
        if (icon) icon.classList.add('hidden');
        if (bars) bars.classList.remove('hidden');
    } else {
        btn.classList.remove('music-active');
        if (icon) icon.classList.remove('hidden');
        if (bars) bars.classList.add('hidden');
    }
}

// ============================================================
// 3D TILT EFFECT — hover card ให้รู้สึก 3D สุดๆ
// ============================================================
function init3DTilt() {
    document.querySelectorAll('.platform-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const rotX = ((y - cy) / cy) * -12;  // องศา tilt แกน X
            const rotY = ((x - cx) / cx) * 12;  // องศา tilt แกน Y
            card.style.transform = `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.04,1.04,1.04)`;
        });
        card.addEventListener('mouseleave', () => {
            // reset กลับไป default
            card.style.transform = 'perspective(1200px) rotateX(0) rotateY(0) scale3d(1,1,1)';
        });
    });
}

// ============================================================
// PASTE BUTTON — กด paste จาก clipboard ได้เลย
// ============================================================
async function pasteUrl(platform) {
    try {
        const text = await navigator.clipboard.readText();
        const input = document.getElementById('input-' + platform);
        if (input) {
            input.value = text;
            input.focus();
            showToast(t('toast.pasted'), 'ok');
        }
    } catch {
        // clipboard permission ถูก block ก็ไม่เป็นไร
        showToast('วางลิงก์ในช่อง input ได้เลยนะ', 'info');
    }
}

// ============================================================
// DOWNLOAD HANDLERS — ดึงข้อมูลวิดีโอจาก API ต่างๆ
// ============================================================

// --- TikTok: ใช้ tikwm.com API ฟรี ไม่มี watermark ---
async function fetchTikTok(url) {
    // tikwm.com เป็น API ที่ไม่ต้อง auth และ CORS-friendly มาก
    const apiUrl = `${TIKWM_API}?url=${encodeURIComponent(url)}&hd=1`;
    const res = await fetch(apiUrl, { headers: { Accept: 'application/json' } });
    const json = await res.json();
    if (json.code !== 0 || !json.data) throw new Error('TikTok API error');
    const d = json.data;
    return {
        title: d.title || 'TikTok Video',
        cover: d.cover || FALLBACK_COVER,
        normal: d.play || null,         // 480p ไม่มีลายน้ำ
        hd: d.hdplay || d.play || null,  // 1080p ไม่มีลายน้ำ
        '4k': null,                    // TikTok ไม่มี 4K จ้า
    };
}

// --- cobalt.tools API helper (v10 format) — with timeout & error handling ---
async function fetchCobalt(url, quality = '1080') {
    const apiUrl = CORS_PROXY + encodeURIComponent(COBALT_API);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000); // 15 วินาทีหลวม timeout

    try {
        const res = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                url,
                quality,
                downloadMode: 'auto',
                filenameStyle: 'basic',
            }),
            signal: controller.signal,
        });

        if (!res.ok) {
            if (res.status === 429) throw new Error('cobalt_ratelimit');
            throw new Error(`Cobalt HTTP ${res.status}`);
        }

        const data = await res.json();
        if (data.status === 'error') throw new Error(data.error?.code || 'cobalt_error');
        return data;
    } catch (err) {
        if (err.name === 'AbortError') throw new Error('cobalt_timeout');
        throw err;
    } finally {
        clearTimeout(timeout);
    }
}

// --- YouTube: ดึง info จาก noembed + download URL จาก cobalt ---
async function fetchYouTube(url) {
    // ดึง metadata ก่อน (thumbnail, title)
    const infoRes = await fetch(`${NOEMBED_API}${encodeURIComponent(url)}`);
    const info = await infoRes.json();

    // ดึง download URLs แต่ละคุณภาพ พร้อมกัน — รอทุก quality
    const [r480, r1080, r4k] = await Promise.allSettled([
        fetchCobalt(url, '480'),
        fetchCobalt(url, '1080'),
        fetchCobalt(url, 'max'),
    ]);

    // แกะ URL จาก response
    // extractUrl — รองรับ cobalt v10 statuses: stream, tunnel, redirect, picker
    const extractUrl = (r) => {
        if (r.status !== 'fulfilled') return null;
        const d = r.value;
        if (['stream', 'tunnel', 'redirect'].includes(d.status)) return d.url;
        if (d.status === 'picker' && d.picker?.length) return d.picker[0].url;
        return null;
    };

    return {
        title: info.title || 'YouTube Video',
        cover: info.thumbnail_url || `https://img.youtube.com/vi/${extractYTId(url)}/maxresdefault.jpg`,
        normal: extractUrl(r480),
        hd: extractUrl(r1080),
        '4k': extractUrl(r4k),
    };
}

// extract YouTube video ID จาก URL หลายรูปแบบ
function extractYTId(url) {
    const match = url.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : '';
}

// --- Instagram: Use snapsave.app API ---
async function fetchInstagram(url) {
    const FALLBACK_COVER = 'https://placehold.co/640x360/1a1a2e/7c3aed?text=No+Preview';
    
    try {
        const formData = new FormData();
        formData.append('url', url);
        
        const res = await fetch('https://snapsave.app/th/download-video-instagram', {
            method: 'POST',
            body: formData,
            signal: AbortSignal.timeout(10000),
        });
        
        if (res.ok) {
            const html = await res.text();
            // Extract video URL from HTML response
            const urlMatch = html.match(/href=["']([^"']*\.mp4[^"']*)["']/i) || 
                           html.match(/src=["']([^"']*\.mp4[^"']*)["']/i) ||
                           html.match(/url["']?:\s*["']([^"']*\.mp4[^"']*)["']/i);
            
            if (urlMatch && urlMatch[1]) {
                const downloadUrl = urlMatch[1];
                return {
                    title: 'Instagram Video',
                    cover: FALLBACK_COVER,
                    normal: downloadUrl,
                    hd: downloadUrl,
                    '4k': null,
                };
            }
        }
    } catch (err) {
        console.warn('[IG] snapsave API failed:', err.message);
    }
    
    // Fallback: Return snapsave.app link
    const snapsaveUrl = `https://snapsave.app/th?url=${encodeURIComponent(url)}`;
    return {
        title: 'Instagram Video',
        cover: FALLBACK_COVER,
        normal: snapsaveUrl,
        hd: snapsaveUrl,
        '4k': null,
    };
}

// --- Facebook: Use snapsave.app API ---
async function fetchFacebook(url) {
    const FALLBACK_COVER = 'https://placehold.co/640x360/1a1a2e/7c3aed?text=No+Preview';
    
    try {
        const formData = new FormData();
        formData.append('url', url);
        
        const res = await fetch('https://snapsave.app/facebook-reels-download', {
            method: 'POST',
            body: formData,
            signal: AbortSignal.timeout(10000),
        });
        
        if (res.ok) {
            const html = await res.text();
            // Extract video URL from HTML response
            const urlMatch = html.match(/href=["']([^"']*\.mp4[^"']*)["']/i) || 
                           html.match(/src=["']([^"']*\.mp4[^"']*)["']/i) ||
                           html.match(/url["']?:\s*["']([^"']*\.mp4[^"']*)["']/i) ||
                           html.match(/download["']?:\s*["']([^"']*\.mp4[^"']*)["']/i);
            
            if (urlMatch && urlMatch[1]) {
                const downloadUrl = urlMatch[1];
                return {
                    title: 'Facebook Video',
                    cover: FALLBACK_COVER,
                    normal: downloadUrl,
                    hd: downloadUrl,
                    '4k': null,
                };
            }
        }
    } catch (err) {
        console.warn('[FB] snapsave API failed:', err.message);
    }
    
    // Fallback: Return snapsave.app link
    const snapsaveUrl = `https://snapsave.app/?url=${encodeURIComponent(url)}`;
    return {
        title: 'Facebook Video',
        cover: FALLBACK_COVER,
        normal: snapsaveUrl,
        hd: snapsaveUrl,
        '4k': null,
    };
}

// ============================================================
// HANDLE DOWNLOAD — main function ที่ถูก call เมื่อ user กด download
// ============================================================
async function handleDownload(platform) {
    const input = document.getElementById('input-' + platform);
    const btn = document.getElementById('btn-' + platform);
    const url = input?.value?.trim();

    // ตรวจ URL ว่ามีหรือเปล่า
    if (!url) {
        showToast(t('toast.err.url'), 'err');
        input?.focus();
        return;
    }
    // validate URL แบบง่ายๆ
    try { new URL(url); } catch {
        showToast(t('toast.err.url'), 'err');
        return;
    }

    // ซ่อน result เก่า reset สถานะ
    resetDownload(platform, false);
    setLoading(platform, true);

    try {
        let data;
        // เลือก fetcher ตาม platform
        if (platform === 'tiktok') data = await fetchTikTok(url);
        else if (platform === 'youtube') data = await fetchYouTube(url);
        else if (platform === 'instagram') data = await fetchInstagram(url);
        else if (platform === 'facebook') data = await fetchFacebook(url);
        else throw new Error('Unknown platform');

        // เก็บ data ไว้ใน state
        state.dlData[platform] = data;

        // render ผลลัพธ์
        renderResult(platform, data);
    } catch (err) {
        console.error(`[${platform}]`, err);
        
        // ให้ message ที่ลึกลับเฉพาะ
        let errorMsg = t('toast.err.api');
        if (err.message?.includes('All')) {
            errorMsg = '😭 API ทั้งหมดยุ่งไป ลองใหม่ได้เลย (ลองอีก 5 นาทีจะดีกว่า)';
        } else if (err.message?.includes('timeout')) {
            errorMsg = '⏱️ API ตอบสนองช้า ลองใหม่ได้เลย';
        } else if (err.message?.includes('cobalt')) {
            errorMsg = '⚠️ Cobalt service ไม่พร้อม ลองใหม่ได้';
        } else if (err.message?.includes('ratelimit')) {
            errorMsg = '🚦 API ว่ายุ่ง ลองอีกนิดนึงได้เลย';
        } else if (err.message?.includes('Network')) {
            errorMsg = '🌐 ปัญหา network ลองตรวจสอบ internet ของคุณ';
        } else if (platform === 'instagram' || platform === 'facebook') {
            errorMsg = '😭 ยังไม่สามารถดึงวิดีโอได้ ลองใหม่อีกครั้งได้เลย';
        }
        showToast(errorMsg, 'err');
    } finally {
        setLoading(platform, false);
    }
}

// ============================================================
// RENDER RESULT — แสดงผลการดาวน์โหลดในกล่อง result card
// ============================================================
function renderResult(platform, data) {
    // อัปเดต cover image
    const coverEl = document.getElementById('cover-' + platform);
    if (coverEl) {
        coverEl.src = data.cover || FALLBACK_COVER;
        coverEl.onerror = () => { coverEl.src = FALLBACK_COVER; }; // fallback ถ้า image โหลดไม่ได้
    }
    // อัปเดต title
    const titleEl = document.getElementById('title-' + platform);
    if (titleEl) titleEl.textContent = data.title || '';

    // อัปเดต quality buttons — enable/disable ตาม URL ที่มี
    const setQBtn = (quality, url) => {
        const btn = document.getElementById(`q-${quality}-${platform}`);
        if (!btn) return;
        if (url) {
            btn.disabled = false;
            btn.removeAttribute('data-url'); // reset ก่อน
            btn.setAttribute('data-url', url);
        } else {
            btn.disabled = true;
        }
    };

    setQBtn('normal', data.normal);
    setQBtn('hd', data.hd);
    setQBtn('4k', data['4k']);

    // auto-select normal เป็น default ให้ user — สะดวกดีจ๊ะ
    selectQuality(platform, 'normal');

    // แสดง result card ด้วย animation fadeInUp
    const resultEl = document.getElementById('result-' + platform);
    if (resultEl) resultEl.classList.remove('hidden');

    // scroll ลงมาดู result
    resultEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ============================================================
// SELECT QUALITY — user แตะ pill เพื่อเลือก quality ที่อยากโหลด
// ============================================================
function selectQuality(platform, quality) {
    // deselect ทุก pill ก่อน แล้วค่อย highlight อันที่ user เลือก
    document.querySelectorAll(`#ql-${platform} .q-btn`).forEach(b => b.classList.remove('selected'));
    const target = document.getElementById(`q-${quality}-${platform}`);
    if (target && !target.disabled) {
        target.classList.add('selected');
        state.selectedQuality[platform] = quality;
    }
}

// ============================================================
// TRIGGER DOWNLOAD — download file หลังจาก user เลือก quality แล้วกด download
// ============================================================
function triggerDownload(platform) {
    // อ่าน quality ที่ user เลือกไว้ ถ้ายังไม่เลือกก็ใช้ normal เป็น default แหละ
    const quality = state.selectedQuality[platform] || 'normal';
    const btn = document.getElementById(`q-${quality}-${platform}`);
    const url = btn?.getAttribute('data-url');
    if (!url) {
        showToast(t('toast.err.fetch'), 'err');
        return;
    }
    // สร้าง a tag แล้ว click เพื่อ download — วิธีคลาสสิคที่ใช้งานได้ทุก browser
    showToast(t('toast.dl.start'), 'ok');
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';       // เปิด tab ใหม่ (บาง API redirect ไปยัง URL อื่น)
    a.rel = 'noopener';
    a.download = `social-downloader-${platform}-${quality}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// ============================================================
// RESET DOWNLOAD — ล้างผลลัพธ์เก่า พร้อมให้โหลดใหม่
// ============================================================
function resetDownload(platform, clearInput = true) {
    // ซ่อน result
    const resultEl = document.getElementById('result-' + platform);
    if (resultEl) resultEl.classList.add('hidden');
    // เคลียร์ input ด้วยถ้า clearInput = true
    if (clearInput) {
        const input = document.getElementById('input-' + platform);
        if (input) { input.value = ''; input.focus(); }
    }
    // ลบ data และ quality selection เก่าออกจาก state ด้วย
    delete state.dlData[platform];
    delete state.selectedQuality[platform];
}

// ============================================================
// UI HELPERS — toast notifications + loading state
// ============================================================
let toastTimer = null;

function showToast(msg, type = 'info') {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    const iconEl = document.getElementById('toast-icon');
    if (!toast || !msgEl) return;

    // เซ็ต icon ตาม type
    const icons = { ok: 'fa-circle-check', err: 'fa-circle-xmark', info: 'fa-circle-info' };
    if (iconEl) iconEl.className = `fa-solid ${icons[type] || icons.info}`;

    // เซ็ต border color ตาม type
    toast.className = 'toast' + (type === 'err' ? ' toast-err' : type === 'ok' ? ' toast-ok' : '');
    msgEl.textContent = msg;

    // แสดง toast
    requestAnimationFrame(() => toast.classList.add('show'));

    // ซ่อน toast หลัง 3 วิ
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

function setLoading(platform, isLoading) {
    const btn = document.getElementById('btn-' + platform);
    const btnText = document.getElementById('btn-' + platform + '-text');
    if (!btn) return;
    btn.disabled = isLoading;
    if (isLoading) {
        // แสดง spinner + ข้อความ loading
        btnText.innerHTML = `<span class="spinner"></span> ${t('loading')}`;
    } else {
        // กลับมาเป็น emoji + ข้อความ download
        btnText.innerHTML = t('dl.btn');
        btn.querySelector('.spinner')?.remove();
    }
}

// ============================================================
// TERMS MODAL — agree แล้วไป เปิดเพลงด้วยเลย
// ============================================================
function initModal() {
    const modal = document.getElementById('modal-terms');
    const agreeBtn = document.getElementById('btn-agree');
    if (!agreeBtn || !modal) return;

    agreeBtn.addEventListener('click', () => {
        // ซ่อน modal ด้วย animation
        modal.style.opacity = '0';
        modal.style.transition = 'opacity 0.4s ease';
        setTimeout(() => modal.classList.add('hidden'), 400);
        // เปิดเพลง! นี่คือ user gesture ที่ browser ยอมรับ
        startMusic();
        showToast('🎶 ยินดีต้อนรับ! เพลิดเพลินกับเพลงได้เลย', 'ok');
    });
}

// ============================================================
// EVENT LISTENERS — bind event ทั้งหมด
// ============================================================
function bindEvents() {
    // hash routing
    window.addEventListener('hashchange', handleHash);
    // Keyboard shortcut: Escape → home
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && state.page !== 'home') navigate('home');
        // Enter ใน input → trigger download
        if (e.key === 'Enter') {
            const pages = ['instagram', 'facebook', 'tiktok', 'youtube'];
            pages.forEach(p => {
                const input = document.getElementById('input-' + p);
                if (document.activeElement === input) handleDownload(p);
            });
        }
    });
}

// ============================================================
// INIT — เริ่มต้น app ทุกอย่างที่นี่
// ============================================================
function init() {
    // โหลด theme และ lang จาก localStorage หรือ default
    applyTheme(state.theme);
    applyLang();
    // handle initial hash
    handleHash();
    // init 3D tilt effect บน platform cards
    init3DTilt();
    // init terms modal
    initModal();
    // bind global events
    bindEvents();
}

// รอให้ DOM โหลดเสร็จก่อน แล้วค่อย init — มาตรฐาน JavaScript
document.addEventListener('DOMContentLoaded', init);
