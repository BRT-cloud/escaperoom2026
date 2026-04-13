import { UI } from '../components/UI.js';
import { store } from '../Store.js';

export function createStage5(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';

    container.innerHTML = `
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 10px;">STAGE 5</h2>
        <p class="stage-instruction">다음 지시사항에 따라 올바른 시스템 종료 프로토콜을 활성화하세요.</p>
        
        <div id="text-box" class="complex-text-box">
            <div class="hard-version">
                [시스템 규정 제 4조 1항]<br>
                본 기기의 전원을 안전하게 차단하기 위해서는 관리자 권한으로 시스템 캐시를 비우고 로그아웃을 수행한 후, 
                우측 하단에 위치한 적색 물리적 차단 스위치를 3초 이상 길게 압박하여 메인보드의 주 전력망 연결을 완전히 해제해야만 합니다.
            </div>
            <div class="easy-version">
                <span class="emoji-icon">1️⃣</span> 먼저 내 정보를 지워주세요 (로그아웃).<br><br>
                <span class="emoji-icon">2️⃣</span> 그 다음, 빨간색 버튼(종료)을 꾹 눌러주세요.
            </div>
        </div>

        <div style="margin-bottom: 30px;">
            <button id="easy-mode-btn" class="neon-btn" style="border-color: var(--neon-green); color: var(--neon-green);">이지 리드(Easy-Read) 모드 변경</button>
        </div>

        <div style="display: flex; gap: 20px;">
            <button class="neon-btn action-btn bg-gray" data-action="logout">로그아웃</button>
            <button class="neon-btn action-btn" data-action="red-btn" style="border-color: red; color: red;">적색 종료 스위치</button>
        </div>
    `;

    const textBox = container.querySelector('#text-box');
    const easyModeBtn = container.querySelector('#easy-mode-btn');
    const actionBtns = container.querySelectorAll('.action-btn');

    let isEasyMode = false;
    let isLoggedOut = false;

    easyModeBtn.addEventListener('click', () => {
        isEasyMode = !isEasyMode;
        if (isEasyMode) {
            textBox.classList.add('easy-mode');
            easyModeBtn.textContent = "원래대로 보기";
            easyModeBtn.style.background = "var(--neon-green)";
            easyModeBtn.style.color = "#000";
        } else {
            textBox.classList.remove('easy-mode');
            easyModeBtn.textContent = "이지 리드(Easy-Read) 모드 변경";
            easyModeBtn.style.background = "transparent";
            easyModeBtn.style.color = "var(--neon-green)";
        }
    });

    const logoutBtn = container.querySelector('[data-action="logout"]');
    const redBtn = container.querySelector('[data-action="red-btn"]');
    
    logoutBtn.addEventListener('click', (e) => {
        isLoggedOut = true;
        e.currentTarget.style.opacity = '0.5';
        e.currentTarget.innerText = "로그아웃 됨";
        UI.showToast("로그아웃 되었습니다.", 1000);
    });

    let pressTimer;
    let progressInterval;
    let progress = 0;
    let isCleared = false;

    const startPress = (e) => {
        if(e.type === 'touchstart') e.preventDefault();
        if (isCleared) return;
        
        if (!isLoggedOut) {
            UI.showToast("오류: 로그아웃을 먼저 진행해야 합니다.", 2000);
            return;
        }
        
        progress = 0;
        redBtn.innerText = "종료 중... (0초)";
        redBtn.style.background = "#500";
        redBtn.style.color = "white";
        
        progressInterval = setInterval(() => {
            progress += 1;
            redBtn.innerText = `종료 중... (${progress}초)`;
        }, 1000);

        pressTimer = setTimeout(() => {
            clearInterval(progressInterval);
            isCleared = true;
            redBtn.innerText = "종료 완료!";
            redBtn.style.background = "green";
            redBtn.style.borderColor = "green";
            redBtn.style.color = "white";
            const message = "지적장애인/발달장애인에게는 화려한 미사여구나 어려운 한자어 대신, 핵심만 담은 쉬운 단어와 직관적인 그림(그림 문자, 이지 리드)이 필요합니다.";
            UI.showClearModal(message, onClear);
        }, 3000);
    };

    const cancelPress = () => {
        if (isCleared) return;
        clearTimeout(pressTimer);
        clearInterval(progressInterval);
        redBtn.innerText = "적색 종료 스위치";
        redBtn.style.background = "transparent";
        redBtn.style.color = "red";
    };

    redBtn.addEventListener('mousedown', startPress);
    redBtn.addEventListener('touchstart', startPress);
    redBtn.addEventListener('mouseup', cancelPress);
    redBtn.addEventListener('mouseleave', cancelPress);
    redBtn.addEventListener('touchend', cancelPress);

    return container;
}
