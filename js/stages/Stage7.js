import { UI } from '../components/UI.js';

export function createStage7(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';
    container.innerHTML = `
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 5px;">STAGE 7</h2>
        <p class="stage-instruction" style="background: rgba(0,0,0,0.5); padding: 5px; border-radius: 5px; font-weight: bold; margin-bottom: 20px;">청각장애인이 화재 경고를 들을 수 있는 방법은?</p>
        
        <div style="display: flex; gap: 10px; margin-bottom: 20px; justify-content: center; z-index: 10; position: relative;">
            <input type="text" id="stage7-input" placeholder="정답 입력" style="padding: 10px; font-size: 1rem; border-radius: 5px; background: rgba(0,0,0,0.7); color: white; border: 2px solid var(--neon-blue); text-align: center;">
            <button id="stage7-submit" class="neon-btn">입력</button>
        </div>

        <div class="alarm-room" id="alarm-room">
            <button class="visual-alarm-btn hidden" id="alarm-btn" style="display: none;">시각 경보기<br>작동</button>
        </div>
    `;
    const alarmRoom = container.querySelector('#alarm-room');
    const alarmBtn = container.querySelector('#alarm-btn');
    const inputFld = container.querySelector('#stage7-input');
    const submitBtn = container.querySelector('#stage7-submit');

    submitBtn.addEventListener('click', () => {
        const val = inputFld.value.replace(/\s+/g, "");
        if (val === "시각경보기") {
            UI.showToast("정답입니다! 시각 경보기를 찾았습니다.", 2000);
            alarmBtn.style.display = "block";
            alarmBtn.classList.remove('hidden');
            inputFld.disabled = true;
            submitBtn.disabled = true;
        } else {
            UI.showToast("틀렸습니다. 다른 방법을 생각해 보세요.", 1500);
            inputFld.value = "";
        }
    });

    alarmBtn.addEventListener('click', () => {
        alarmBtn.classList.add('active');
        alarmBtn.innerText = "대피!!";
        alarmRoom.classList.add('flashing');
        
        setTimeout(() => {
            UI.showClearModal("청각장애인은 소리로 전달되는 비상벨을 인지하기 어렵습니다. 시각 경보기나 스마트폰 진동 알림 등 대체 감각을 활용한 알림이 필수적입니다.", onClear);
        }, 2000);
    });

    return container;
}
