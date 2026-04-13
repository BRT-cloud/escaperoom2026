import { UI } from '../components/UI.js';

export function createStage4(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper shake-active'; // Apply shake from the start

    container.innerHTML = `
        <div class="chaos-bg"></div>
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 10px;">STAGE 4</h2>
        <p class="stage-instruction">수많은 자극이 한 번에 쏟아지고 있습니다.<br>안정이 필요합니다. 도움을 줄 수 있는 장치를 찾으세요.</p>
        
        <div style="display: flex; gap: 40px; margin-top: 50px; justify-content: center; flex-wrap: wrap;">
            <div class="calm-item" data-id="wrong">📻</div>
            <div class="calm-item" data-id="wrong">📱</div>
            <div class="calm-item" id="headphones" data-id="correct" title="노이즈 캔슬링 헤드폰">🎧</div>
            <div class="calm-item" data-id="wrong">📢</div>
        </div>
    `;

    const items = container.querySelectorAll('.calm-item');

    items.forEach(item => {
        item.addEventListener('click', (e) => {
            const type = e.currentTarget.getAttribute('data-id');
            if (type === 'correct') {
                // Stop the shake, dim the background
                container.classList.remove('shake-active');
                container.querySelector('.chaos-bg').style.opacity = '0';
                
                UI.showToast("자극이 줄어들고 마음이 안정되었습니다.", 2000);
                
                setTimeout(() => {
                    const message = "자폐성장애인 중 일부는 시각, 청각 등의 감각 자극에 매우 예민합니다. 노이즈 캔슬링 헤드폰이나 조용한 휴식 공간은 수많은 자극 사이에서 안정을 찾기 위한 훌륭한 배려입니다.";
                    UI.showClearModal(message, onClear);
                }, 1500);
            } else {
                UI.showToast("이것은 도움이 되지 않는 것 같습니다.", 1000);
            }
        });
    });

    return container;
}
