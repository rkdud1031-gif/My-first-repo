// ===================================
// SweetStep Common JavaScript
// ===================================

// ===== INTERSECTION OBSERVER FOR ANIMATIONS =====
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.fade-in, .scale-in').forEach(el => observer.observe(el));
  initVoiceControl();
  setActiveNavLink();
});

// ===== ACTIVE NAV LINK =====
function setActiveNavLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, icon = '🍰', type = 'success') {
  const container = document.querySelector('.toast-container') || createToastContainer();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.borderLeftColor = type === 'error' ? '#FF4B4B' : type === 'info' ? '#4D96FF' : '#FF6B9D';
  toast.innerHTML = `<span style="font-size:20px">${icon}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function createToastContainer() {
  const div = document.createElement('div');
  div.className = 'toast-container';
  document.body.appendChild(div);
  return div;
}

// ===== VOICE CONTROL =====
let recognition = null;
let isListening = false;
let voiceCallback = null;

function initVoiceControl() {
  const voiceBtn = document.getElementById('voiceBtn');
  const voiceModal = document.getElementById('voiceModal');
  if (!voiceBtn) return;

  voiceBtn.addEventListener('click', toggleVoice);

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    voiceBtn.title = '음성 인식이 지원되지 않는 브라우저입니다';
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = 'ko-KR';
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map(r => r[0].transcript)
      .join('');
    
    const transcriptEl = document.getElementById('voiceTranscript');
    if (transcriptEl) transcriptEl.textContent = `"${transcript}"`;

    if (event.results[event.results.length - 1].isFinal) {
      handleVoiceCommand(transcript.toLowerCase().trim());
    }
  };

  recognition.onend = () => {
    stopListening();
  };

  recognition.onerror = (e) => {
    console.warn('Voice error:', e.error);
    stopListening();
    if (e.error !== 'no-speech') {
      showToast('음성 인식에 실패했습니다. 다시 시도해주세요.', '🎤', 'error');
    }
  };
}

function toggleVoice() {
  if (isListening) {
    stopListening();
  } else {
    startListening();
  }
}

function startListening() {
  if (!recognition) {
    showToast('이 브라우저는 음성 인식을 지원하지 않습니다.', '😢', 'error');
    return;
  }
  isListening = true;
  const btn = document.getElementById('voiceBtn');
  const modal = document.getElementById('voiceModal');
  if (btn) btn.classList.add('listening');
  if (modal) modal.classList.add('show');
  try {
    recognition.start();
  } catch(e) {}
  showToast('듣고 있어요! 명령을 말씀해주세요 🎤', '🎤', 'info');
}

function stopListening() {
  isListening = false;
  const btn = document.getElementById('voiceBtn');
  const modal = document.getElementById('voiceModal');
  if (btn) btn.classList.remove('listening');
  if (modal) modal.classList.remove('show');
  if (recognition) {
    try { recognition.stop(); } catch(e) {}
  }
}

function handleVoiceCommand(cmd) {
  console.log('Voice command:', cmd);

  // Navigation commands
  if (cmd.includes('홈') || cmd.includes('메인')) {
    showToast('홈 페이지로 이동합니다!', '🏠');
    setTimeout(() => location.href = 'index.html', 800);
    return;
  }
  if (cmd.includes('탐색') || cmd.includes('디저트 찾기') || cmd.includes('찾기')) {
    showToast('디저트 탐색 페이지로 이동합니다!', '🌍');
    setTimeout(() => location.href = 'explore.html', 800);
    return;
  }
  if (cmd.includes('커뮤니티') || cmd.includes('발자국')) {
    showToast('커뮤니티 페이지로 이동합니다!', '👣');
    setTimeout(() => location.href = 'community.html', 800);
    return;
  }
  if (cmd.includes('재료') || cmd.includes('냉장고') || cmd.includes('인벤토리')) {
    showToast('스마트 인벤토리로 이동합니다!', '🛒');
    setTimeout(() => location.href = 'inventory.html', 800);
    return;
  }

  // Page-specific callbacks
  if (typeof window.onVoiceCommand === 'function') {
    const handled = window.onVoiceCommand(cmd);
    if (handled) return;
  }

  showToast(`"${cmd}" - 명령을 인식했어요!`, '🎵', 'info');
}

// ===== REGISTER VOICE CALLBACK =====
function registerVoiceCallback(callback) {
  voiceCallback = callback;
}

// ===== MASCOT TOOLTIP =====
function initMascot() {
  const mascot = document.getElementById('mascotFloat');
  if (!mascot) return;
  
  const tips = [
    '안녕하세요! 슈슈예요 🍰 전 세계 디저트를 탐험해볼까요?',
    '마이크 버튼을 누르면 목소리로 조작할 수 있어요! 🎤',
    '냉장고 속 재료로 만들 수 있는 디저트를 찾아드려요! 🧁',
    '레시피 클릭하면 영상과 텍스트가 자동으로 맞춰져요! ✨',
    '커뮤니티에서 전 세계 친구들과 소통해보세요! 🌍'
  ];
  
  let tipIndex = 0;
  mascot.addEventListener('click', () => {
    showToast(tips[tipIndex % tips.length], '🧁', 'info');
    tipIndex++;
  });
}

document.addEventListener('DOMContentLoaded', initMascot);
