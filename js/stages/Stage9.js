import { UI } from '../components/UI.js';

export function createStage9(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';
    container.innerHTML = `
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 5px;">STAGE 9</h2>
        <p class="stage-instruction" style="background: rgba(0,0,0,0.5); padding: 5px; border-radius: 5px; font-weight: bold; margin-bottom: 10px;">평범한 교실이지만, 조명과 작은 흔들림도 엄청난 자극으로 다가옵니다.<br>자극 필터를 내려 안정을 찾고 칠판의 글씨(암호)를 읽으세요.</p>
        
        <div class="sensory-room" id="sensory-room">
            <div class="flashing-neon" style="left:15%; top:15%;">💡</div>
            <div class="flashing-neon" style="right:15%; top:45%;">🌀</div>
            <div class="flashing-neon" style="left:30%; bottom:15%;">✨</div>
            <div class="flashing-neon" style="right:25%; top:10%;">🪩</div>
            <div id="secret-code" class="chalk-text">정답: RELAX</div>
        </div>
        
        <input type="range" id="filter-slider" class="filter-slider" min="0" max="100" value="100" style="width: 80%; max-width: 400px; margin-top:20px;">
        <p style="margin-top:10px; font-weight:bold; color:var(--neon-green);">시각 자극 조절 (100 -> 0)</p>
        
        <div style="display: flex; gap: 10px; margin-top: 20px; justify-content: center;">
            <input type="text" id="stage9-pw" placeholder="암호 입력" style="padding: 10px; font-size: 1rem; border-radius: 5px; background: rgba(0,0,0,0.7); color: white; border: 2px solid var(--neon-blue); text-align: center;">
            <button id="stage9-submit" class="neon-btn">확인</button>
        </div>
    `;
    const slider = container.querySelector('#filter-slider');
    const secretCode = container.querySelector('#secret-code');
    const neons = container.querySelectorAll('.flashing-neon');
    const inputPw = container.querySelector('#stage9-pw');
    const submitBtn = container.querySelector('#stage9-submit');
    const room = container.querySelector('#sensory-room');

    let shakeInterval = setInterval(() => {
        const val = slider.value;
        const intensity = val / 100;
        if(intensity > 0) {
            room.style.transform = `translate(${(Math.random()-0.5)*15*intensity}px, ${(Math.random()-0.5)*15*intensity}px) scale(${1 + intensity*0.05})`;
        } else {
            room.style.transform = `translate(0,0) scale(1)`;
        }
    }, 50);

    slider.addEventListener('input', (e) => {
        const val = e.target.value;
        const intensity = val / 100;
        
        neons.forEach(n => {
            n.style.opacity = intensity;
            n.style.filter = `hue-rotate(${Math.random()*360}deg)`;
        });
        
        room.style.filter = `saturate(${100 + intensity*200}%) contrast(${100 + intensity*100}%) brightness(${100 + intensity*50}%)`;
        
        if (val < 20) {
            secretCode.style.opacity = 1 - (val/20);
            secretCode.style.filter = `blur(${val/4}px)`;
        } else {
            secretCode.style.opacity = 0;
            secretCode.style.filter = `blur(10px)`;
        }
    });

    slider.dispatchEvent(new Event('input'));

    submitBtn.addEventListener('click', () => {
        const val = inputPw.value.trim().toUpperCase();
        if (val === "RELAX") {
            clearInterval(shakeInterval);
            UI.showToast("정답입니다! 안정을 되찾았습니다.", 2000);
            
            slider.disabled = true;
            inputPw.disabled = true;
            submitBtn.disabled = true;
            
            setTimeout(() => {
                const message = "강한 빛, 소음 등 특정 패턴은 발달장애인에게 엄청난 불안과 고통(Sensory Overload)을 줍니다. 시각적 자극이나 시끄러운 소리를 줄여주는 환경(안정실, 조도 조절 등)이 절대적으로 필요합니다.";
                UI.showClearModal(message, onClear);
            }, 1000);
        } else {
            UI.showToast("암호가 틀렸습니다. 칠판을 잘 확인해 보세요.", 1500);
            inputPw.value = "";
        }
    });

    return container;
}
