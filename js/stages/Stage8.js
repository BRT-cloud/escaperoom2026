import { UI } from '../components/UI.js';

export function createStage8(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';
    container.innerHTML = `
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 5px;">STAGE 8</h2>
        <p class="stage-instruction" style="background: rgba(0,0,0,0.5); padding: 5px; border-radius: 5px; font-weight: bold; margin-bottom: 20px; font-size: 0.95rem;">연령, 성별, 장애 유무에 상관없이 누구나 편리하게 이용할 수 있는 설계/디자인은?<br>(초성 힌트: ㅇㄴㅂㅅㄷㅈㅇ)</p>
        
        <div style="display: flex; gap: 10px; margin-bottom: 20px; justify-content: center; z-index: 10; position: relative;">
            <input type="text" id="stage8-input" placeholder="정답 입력" style="padding: 10px; font-size: 1rem; border-radius: 5px; background: rgba(0,0,0,0.7); color: white; border: 2px solid var(--neon-blue); text-align: center;">
            <button id="stage8-submit" class="neon-btn">입력</button>
        </div>

        <div class="kiosk-scene" id="kiosk-scene" style="width: 100%; max-width: 500px; height: 350px; margin: 0 auto; background-image: url('assets/bg_kiosk_fail.png'); background-size: cover; background-position: center; border: 2px solid #555; border-radius: 10px; box-shadow: 0 0 15px rgba(0,0,0,0.8); transition: background-image 0.5s ease;">
        </div>
    `;
    const scene = container.querySelector('#kiosk-scene');
    const inputFld = container.querySelector('#stage8-input');
    const submitBtn = container.querySelector('#stage8-submit');

    submitBtn.addEventListener('click', () => {
        const val = inputFld.value.replace(/\s+/g, "");
        if (val === "유니버셜디자인" || val === "유니버설디자인") {
            UI.showToast("정답입니다! 키오스크가 스스로 높이를 조절합니다.", 2000);
            scene.style.backgroundImage = "url('assets/bg_kiosk_success.png')";
            inputFld.disabled = true;
            submitBtn.disabled = true;
            
            setTimeout(() => {
                UI.showClearModal("누구에게나 평등하고 편리한 세상을 만드는 '유니버셜 디자인(Universal Design)'은 휠체어 이용자나 키가 작은 어린이가 닿을 수 없는 높이의 키오스크 같은 장벽을 허무는 훌륭한 철학이자 기술입니다.", onClear);
            }, 2500);
        } else {
            UI.showToast("틀렸습니다. 힌트(ㅇㄴㅂㅅㄷㅈㅇ)를 확인해 보세요.", 1500);
            inputFld.value = "";
        }
    });

    return container;
}
