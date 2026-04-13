import { UI } from '../components/UI.js';

export function createStage10(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';
    container.innerHTML = `
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 10px;">STAGE 10</h2>
        <p class="stage-instruction">다음 지시문을 읽고 알맞은 행동을 '순서대로' 실행하세요.</p>
        
        <div class="jargon-text" id="jargon-text">
            [절차 10-A]<br>
            귀하는 우선적으로 본 시설의 출입구 개방 장치를 물리적으로 인가동작(당김)하여야 하며,<br>
            이어서 외부로 향하는 보행로를 따라 이탈을 수행하여 최종적으로 본 탈출 시퀀스를 종료(귀가)해야 합니다.
        </div>
        
        <button id="aac-toggle-btn" class="neon-btn" style="margin-top: 15px; border-color: var(--neon-green); color: var(--neon-green);">그림 기호 (AAC) 모드로 보기</button>
        
        <div class="aac-container">
            <div class="aac-card" data-action="home"><div class="aac-icon">🏠</div>집에 가다</div>
            <div class="aac-card" data-action="run"><div class="aac-icon">🏃</div>나가다</div>
            <div class="aac-card" data-action="pull"><div class="aac-icon">🚪</div>문 당기다</div>
        </div>
    `;
    const toggleBtn = container.querySelector('#aac-toggle-btn');
    const jargonText = container.querySelector('#jargon-text');
    const cards = container.querySelectorAll('.aac-card');
    
    let isAAC = false;
    let sequence = [];
    const correctSeq = ['pull', 'run', 'home'];

    toggleBtn.addEventListener('click', () => {
        isAAC = !isAAC;
        if (isAAC) {
            jargonText.style.background = "rgba(57, 255, 20, 0.1)";
            jargonText.style.borderLeftColor = "var(--neon-green)";
            jargonText.style.color = "#fff";
            jargonText.innerHTML = `
                보기 쉽게 바뀐 지시문:<br>
                1. <strong>문 당기다</strong><br>
                2. <strong>나가다</strong><br>
                3. <strong>집에 가다</strong>
            `;
            toggleBtn.innerText = "원래 문장 보기";
        } else {
            jargonText.style.background = "rgba(255,0,0,0.1)";
            jargonText.style.borderLeftColor = "red";
            jargonText.style.color = "#ff5555";
            jargonText.innerHTML = `
                [절차 10-A]<br>
                귀하는 우선적으로 본 시설의 출입구 개방 장치를 물리적으로 인가동작(당김)하여야 하며,<br>
                이어서 외부로 향하는 보행로를 따라 이탈을 수행하여 최종적으로 본 탈출 시퀀스를 종료(귀가)해야 합니다.
            `;
            toggleBtn.innerText = "그림 기호 (AAC) 모드로 보기";
        }
        sequence = [];
        cards.forEach(c => c.classList.remove('selected'));
    });

    cards.forEach(card => {
        card.addEventListener('click', () => {
            const action = card.getAttribute('data-action');
            if (sequence.includes(action)) return;
            
            card.classList.add('selected');
            sequence.push(action);
            
            if (sequence.length === 3) {
                if (sequence.join(',') === correctSeq.join(',')) {
                    UI.showClearModal("어려운 말과 복잡한 표지판은 발달장애인 뿐만 아니라 어린이, 외국인에게도 무거운 장벽입니다. 직관적인 쉬운 그림(픽토그램)과 보완대체의사소통(AAC)은 누구에게나 친절한 방식입니다.", onClear);
                } else {
                    UI.showToast("순서가 틀렸습니다. 다시 시도해 주세요.", 2000);
                    sequence = [];
                    setTimeout(() => {
                        cards.forEach(c => c.classList.remove('selected'));
                    }, 500);
                }
            }
        });
    });

    return container;
}
