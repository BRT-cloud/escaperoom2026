import { UI } from '../components/UI.js';

export function createStage1(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';

    container.innerHTML = `
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 10px;">STAGE 1</h2>
        <p class="stage-instruction">화면이 잘 보이지 않습니다.<br>소리에 의존하여 숨겨진 시스템(버튼)의 위치를 찾아 활성화하세요.</p>
        <div class="stage1-container" style="width: 100%; max-width: 600px; margin: 0 auto; border: 3px solid var(--neon-blue); border-radius: 12px; box-shadow: 0 0 20px var(--neon-blue); overflow: hidden; isolation: isolate; background: rgba(0,0,0,0.5);">
            <div class="stage1-area stage1-blur" id="stage1-area" style="border: none !important; border-radius: 0;">
                <div id="hidden-target" class="hidden-key" style="top: 40%; left: 70%;"></div>
            </div>
        </div>
    `;

    const area = container.querySelector('#stage1-area');
    const target = container.querySelector('#hidden-target');

    // Create a synthesizer sound for hover using Web Audio API
    let audioCtx;
    let oscillator;
    let gainNode;

    const playBeep = () => {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        
        oscillator = audioCtx.createOscillator();
        gainNode = audioCtx.createGain();
        
        oscillator.type = 'sine'; // Soft retro beep
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
        
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.1);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        oscillator.start();
    };

    const stopBeep = () => {
        if (gainNode && oscillator) {
            gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.1);
            setTimeout(() => {
                try {
                    oscillator.stop();
                } catch(e){}
            }, 100);
        }
    };

    target.addEventListener('mouseenter', () => {
        playBeep();
        target.style.boxShadow = "0 0 15px var(--neon-blue) inset";
    });

    target.addEventListener('mouseleave', () => {
        stopBeep();
        target.style.boxShadow = "none";
    });

    target.addEventListener('click', () => {
        stopBeep();
        area.classList.remove('stage1-blur'); // Clear blur upon solving
        area.classList.add('cleared');
        target.classList.add('revealed');
        
        setTimeout(() => {
            const message = "시각장애인에게는 시각 정보뿐만 아니라 소리와 촉각을 통한 안내(예: 음향신호기, 점자블록)가 매우 중요합니다. 보이지 않아 답답했던 경험을 기억해 주세요.";
            UI.showClearModal(message, onClear);
        }, 2000);
    });

    return container;
}
