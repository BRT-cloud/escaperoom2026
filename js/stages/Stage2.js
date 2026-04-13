import { UI } from '../components/UI.js';
import { store } from '../Store.js';

export function createStage2(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';

    container.innerHTML = `
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 10px;">STAGE 2</h2>
        <p class="stage-instruction">오디오에서 재생되는 암호를 듣고 입력하세요.<br>(소리가 들리지 않는 상황을 가정합니다.)</p>
        
        <div class="speaker-icon">🔈</div>
        
        <div style="display: flex; gap: 10px; margin-top: 20px;">
            <input type="text" id="password-input" placeholder="암호 입력" style="padding: 10px; font-size: 1rem; border-radius: 5px; outline: none; border: 2px solid var(--neon-blue); background: rgba(0,0,0,0.5); color: white; text-align: center;">
            <button id="submit-btn" class="neon-btn">해제</button>
        </div>

        <div style="margin-top: 40px;">
            <button id="toggle-subtitles" class="neon-btn" style="border-color: var(--neon-pink); color: var(--neon-pink);">자막 모드 켜기</button>
        </div>
    `;

    const pwInput = container.querySelector('#password-input');
    const submitBtn = container.querySelector('#submit-btn');
    const toggleBtn = container.querySelector('#toggle-subtitles');

    const correctAnswer = "420장애인의날";

    // Subtitles Toast logic
    let subtitleInterval;

    const showSubtitles = () => {
        if (!store.getState().isSubtitlesEnabled) return;
        UI.showToast(`[오디오 메시지]: 접근 암호는 ${correctAnswer} 입니다.`, 4000);
    };

    toggleBtn.addEventListener('click', () => {
        const isEnabled = store.getState().isSubtitlesEnabled;
        store.setState({ isSubtitlesEnabled: !isEnabled });

        if (!isEnabled) {
            toggleBtn.textContent = "자막 모드 끄기";
            toggleBtn.style.background = "var(--neon-pink)";
            toggleBtn.style.color = "#000";
            showSubtitles();
            subtitleInterval = setInterval(showSubtitles, 5000);
        } else {
            toggleBtn.textContent = "자막 모드 켜기";
            toggleBtn.style.background = "transparent";
            toggleBtn.style.color = "var(--neon-pink)";
            clearInterval(subtitleInterval);
        }
    });

    submitBtn.addEventListener('click', () => {
        if (pwInput.value.trim().toUpperCase() === correctAnswer) {
            clearInterval(subtitleInterval);
            
            const message = "청각장애인에게는 수어뿐만 아니라 영상/음성 매체에 제공되는 자막과 폐쇄자막(CC)이 필수적인 정보 접근 수단입니다.";
            UI.showClearModal(message, onClear);
        } else {
            UI.showToast("암호가 틀렸습니다.", 2000);
            pwInput.value = "";
        }
    });

    return container;
}
