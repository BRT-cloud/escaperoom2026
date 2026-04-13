import { UI } from '../components/UI.js';

export function createStage6(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';
    container.innerHTML = `
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 10px;">STAGE 6</h2>
        <p class="stage-instruction">앞이 전혀 보이지 않아 점자블록(안전한 길)에 의지해야 합니다.<br>마우스(지팡이)로 조심스럽게 더듬어 안전한 길을 끝까지 찾아 연결하세요.</p>
        <div class="tactile-grid" id="tactile-grid"></div>
    `;
    const grid = container.querySelector('#tactile-grid');
    const pathIdxs = [0, 5, 6, 11, 12, 13, 18, 23, 24]; // 5x5 grid, 0-24
    let currentStep = 0;

    for (let i = 0; i < 25; i++) {
        const cell = document.createElement('div');
        cell.className = 'tactile-cell';
        if (pathIdxs.includes(i)) cell.classList.add('path');
        
        cell.addEventListener('mouseenter', () => {
            if (pathIdxs[currentStep] === i) {
                cell.classList.add('revealed');
                currentStep++;
                if (currentStep === pathIdxs.length) {
                    UI.showToast("무사히 건넜습니다!", 2000);
                    setTimeout(() => {
                        UI.showClearModal("시각장애인에게 점자블록과 음향신호기는 생명선과 같습니다. 앞을 가로막는 장애물이 없도록 배려해야 합니다.", onClear);
                    }, 1000);
                }
            } else if (!cell.classList.contains('revealed')) {
                cell.classList.add('revealed', 'wrong');
                UI.showToast("길을 이탈했습니다. 처음부터 다시 집중해 보세요.", 1500);
                setTimeout(() => {
                    grid.querySelectorAll('.tactile-cell').forEach(c => c.classList.remove('revealed', 'wrong'));
                    currentStep = 0; // reset
                }, 1000);
            }
        });
        grid.appendChild(cell);
    }
    return container;
}
