export function createStage3(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';
    
    container.innerHTML = `
        <div style="position: absolute; top:0; left:0; width:100%; height:100%; z-index:-1; 
                    background-image: url('assets/bg_stage3.png'); background-size: cover; 
                    background-position: center; filter: brightness(0.4);">
        </div>
        
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 20px; z-index: 10; position: relative;">STAGE 3</h2>
        <p class="stage-instruction" style="z-index: 10; position: relative; font-weight: bold; background: rgba(0,0,0,0.5); padding: 10px; border-radius: 5px;">휠체어를 타고 있습니다. 하지만 가파른 계단이 앞을 가로막고 있습니다.<br>지금 필요한 것은 무엇일까요?</p>
        
        <div style="display: flex; gap: 10px; margin-top: 40px; z-index: 10; position: relative; justify-content: center;">
            <input type="text" id="answer-input" placeholder="정답 입력" style="padding: 10px; font-size: 1rem; border-radius: 5px; outline: none; border: 2px solid var(--neon-blue); background: rgba(0,0,0,0.7); color: white; text-align: center;">
            <button id="submit-answer-btn" class="neon-btn">장치 활성화</button>
        </div>
    `;

    const answerInput = container.querySelector('#answer-input');
    const submitBtn = container.querySelector('#submit-answer-btn');

    submitBtn.addEventListener('click', () => {
        const val = answerInput.value.trim().toLowerCase();
        if (val === "경사로") {
            UI.showToast("정답입니다! 가상의 경사로가 설치되었습니다.", 2000);
            setTimeout(() => {
                const message = "지체장애인 등 휠체어/유아차 이용자에게는 단 한 칸의 계단도 거대한 장벽입니다. 경사로나 엘리베이터, 리프트 등 무장애(Barrier-Free) 환경이 필수적입니다.";
                UI.showClearModal(message, onClear);
            }, 1000);
        } else {
            UI.showToast("이것만으로는 계단을 오를 수 없습니다. 다시 생각해 보세요.", 2000);
            answerInput.value = "";
        }
    });

    return container;
}
