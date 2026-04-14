class Store {
    constructor() {
        this.state = {
            currentStage: 1,
            maxStage: 10,
            isSubtitlesEnabled: false,
            isEasyReadEnabled: false,
        };
        this.listeners = [];
    }
    getState() { return this.state; }
    setState(newState) {
        this.state = { ...this.state, ...newState };
        this.notify();
    }
    subscribe(listener) { this.listeners.push(listener); }
    notify() { this.listeners.forEach(listener => listener(this.state)); }
}
const store = new Store();

class UI {
    static showToast(message, duration = 3000) {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => { if (container.contains(toast)) container.removeChild(toast); }, duration);
    }
    static showClearModal(message, onNext) {
        const modal = document.getElementById('modal-container');
        const messageEl = document.getElementById('modal-message');
        const nextBtn = document.getElementById('next-stage-btn');
        messageEl.textContent = message;
        modal.classList.remove('hidden');
        const handleNext = () => {
            modal.classList.add('hidden');
            nextBtn.removeEventListener('click', handleNext);
            onNext();
        };
        nextBtn.addEventListener('click', handleNext);
    }
}

function createStage1(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';
    container.innerHTML = `
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 10px;">STAGE 1</h2>
        <p class="stage-instruction">화면이 잘 보이지 않습니다.<br>소리에 의존하여 숨겨진 시스템(버튼)의 위치를 찾아 활성화하세요.</p>
        <div class="stage1-container" style="width: 100%; max-width: 600px; margin: 0 auto; border: 3px solid var(--neon-blue); border-radius: 12px; box-shadow: 0 0 20px var(--neon-blue); overflow: hidden; isolation: isolate; background: rgba(0,0,0,0.5);">
            <div class="stage1-area stage1-blur" id="stage1-area" style="border: none !important; border-radius: 0;">
                <div id="hidden-target" class="hidden-key" style="top: 35%; left: 50%; transform: translate(-50%, -50%); width: 60px; height: 60px;"></div>
            </div>
        </div>
    `;
    const area = container.querySelector('#stage1-area');
    const target = container.querySelector('#hidden-target');
    let audioCtx;
    let oscillator;
    let gainNode;
    const playBeep = () => {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        oscillator = audioCtx.createOscillator();
        gainNode = audioCtx.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.1);
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
    };
    const stopBeep = () => {
        if (gainNode && oscillator) {
            gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.1);
            setTimeout(() => { try { oscillator.stop(); } catch(e){} }, 100);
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
        area.classList.remove('stage1-blur');
        area.classList.add('cleared');
        target.classList.add('revealed');
        setTimeout(() => {
            const message = "시각장애인에게는 시각 정보뿐만 아니라 소리와 촉각을 통한 안내(예: 음향신호기, 점자블록)가 매우 중요합니다. 보이지 않아 답답했던 경험을 기억해 주세요.";
            UI.showClearModal(message, onClear);
        }, 2000);
    });
    return container;
}

function createStage2(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';
    container.innerHTML = `
        <div style="position: absolute; top:0; left:0; width:100%; height:100%; z-index:-1; 
                    background-image: url('assets/bg_stage2.png'); background-size: cover; 
                    background-position: center; filter: brightness(0.5);">
        </div>
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 10px; z-index:10; position:relative;">STAGE 2</h2>
        <p class="stage-instruction" style="z-index:10; position:relative; background: rgba(0,0,0,0.6); padding: 5px 10px; border-radius: 5px; font-weight:bold;">오디오에서 재생되는 암호를 듣고 입력하세요.<br>(소리가 들리지 않는 상황을 가정합니다.)</p>
        <div class="speaker-icon" style="z-index:10; position:relative;">🔈</div>
        <div style="display: flex; gap: 10px; margin-top: 20px; z-index:10; position:relative;">
            <input type="text" id="password-input" placeholder="암호 입력" style="padding: 10px; font-size: 1rem; border-radius: 5px; outline: none; border: 2px solid var(--neon-blue); background: rgba(0,0,0,0.5); color: white; text-align: center;">
            <button id="submit-btn" class="neon-btn">해제</button>
        </div>
        <div style="margin-top: 40px; z-index:10; position:relative;">
            <button id="toggle-subtitles" class="neon-btn" style="border-color: var(--neon-pink); color: var(--neon-pink);">자막 모드 켜기</button>
        </div>
    `;
    const pwInput = container.querySelector('#password-input');
    const submitBtn = container.querySelector('#submit-btn');
    const toggleBtn = container.querySelector('#toggle-subtitles');
    const correctAnswer = "420장애인의날";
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

function createStage3(onClear) {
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

function createStage4(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper shake-active';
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

function createStage5(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';
    container.innerHTML = `
        <div style="position: absolute; top:0; left:0; width:100%; height:100%; z-index:-1; background-image: url('assets/bg_stage5.png'); background-size: cover; background-position: center; filter: brightness(0.4);"></div>
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 10px; z-index:10; position:relative;">STAGE 5</h2>
        <p class="stage-instruction" style="z-index:10; position:relative; background: rgba(0,0,0,0.6); padding: 5px 10px; border-radius: 5px; font-weight:bold;">다음 지시사항에 따라 올바른 시스템 종료 프로토콜을 활성화하세요.</p>
        <div id="text-box" class="complex-text-box" style="z-index:10; position:relative;">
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
        <div style="margin-bottom: 30px; z-index:10; position:relative;">
            <button id="easy-mode-btn" class="neon-btn" style="border-color: var(--neon-green); color: var(--neon-green);">이지 리드(Easy-Read) 모드 변경</button>
        </div>
        <div style="display: flex; gap: 20px; z-index:10; position:relative;">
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

function createStage6(onClear) {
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

function createStage7(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';
    container.innerHTML = `
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 5px;">STAGE 7</h2>
        <p class="stage-instruction" style="background: rgba(0,0,0,0.5); padding: 5px; border-radius: 5px; font-weight: bold; margin-bottom: 20px;">청각장애인이 화재 경고를 들을 수 있는 방법은?</p>
        
        <div style="display: flex; gap: 10px; margin-bottom: 10px; justify-content: center; z-index: 10; position: relative;">
            <input type="text" id="stage7-input" placeholder="정답 입력" style="padding: 10px; font-size: 1rem; border-radius: 5px; background: rgba(0,0,0,0.7); color: white; border: 2px solid var(--neon-blue); text-align: center;">
            <button id="stage7-submit" class="neon-btn">입력</button>
        </div>
        <div style="text-align: center; margin-bottom: 20px; z-index: 10; position: relative;">
            <p id="stage7-hint" style="color: var(--neon-pink); font-weight: bold; margin-bottom: 10px; font-size: 1.1rem; text-shadow: 0 0 5px var(--neon-pink);">초성 힌트: ㅅ ㄱ ㄱ ㅂ ㄱ</p>
            <button id="stage7-pass" class="neon-btn hidden" style="border-color: #ff5555; color: #ff5555;">1회 패스권 사용</button>
        </div>

        <div class="alarm-room" id="alarm-room">
            <button class="visual-alarm-btn hidden" id="alarm-btn" style="display: none;">시각경보기</button>
        </div>
    `;
    const alarmRoom = container.querySelector('#alarm-room');
    const alarmBtn = container.querySelector('#alarm-btn');
    const inputFld = container.querySelector('#stage7-input');
    const submitBtn = container.querySelector('#stage7-submit');
    const passBtn = container.querySelector('#stage7-pass');

    let failCount = 0;

    submitBtn.addEventListener('click', () => {
        const val = inputFld.value.replace(/\s+/g, "");
        if (val === "시각경보기") {
            UI.showToast("정답입니다! 시각 경보기를 찾았습니다.", 2000);
            alarmBtn.style.display = "flex";
            alarmBtn.classList.remove('hidden');
            inputFld.disabled = true;
            submitBtn.disabled = true;
            passBtn.classList.add('hidden');
        } else {
            failCount++;
            UI.showToast("틀렸습니다. 다른 방법을 생각해 보세요.", 1500);
            inputFld.value = "";
            
            if (failCount >= 1) {
                passBtn.classList.remove('hidden');
            }
        }
    });

    passBtn.addEventListener('click', () => {
        UI.showToast("패스권을 사용했습니다! 정답: 시각경보기", 2000);
        alarmBtn.style.display = "flex";
        alarmBtn.classList.remove('hidden');
        inputFld.disabled = true;
        submitBtn.disabled = true;
        passBtn.disabled = true;
    });

    alarmBtn.addEventListener('click', () => {
        alarmBtn.classList.add('active');
        alarmBtn.innerText = "화재가 발생하였습니다. 어서 밖으로 대피하세요.";
        alarmRoom.classList.add('flashing');
        
        setTimeout(() => {
            UI.showClearModal("청각장애인은 소리로 전달되는 비상벨을 인지하기 어렵습니다. 시각 경보기나 스마트폰 진동 알림 등 대체 감각을 활용한 알림이 필수적입니다.", onClear);
        }, 2000);
    });

    return container;
}

function createStage8(onClear) {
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

function createStage9(onClear) {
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

function createStage10(onClear) {
    const container = document.createElement('div');
    container.className = 'stage-wrapper';
    container.innerHTML = `
        <div style="position: absolute; top:0; left:0; width:100%; height:100%; z-index:-1; background-image: url('assets/bg_stage10.png'); background-size: cover; background-position: center; filter: brightness(0.5);"></div>
        <h2 class="neon-title" style="font-size:2rem; margin-bottom: 10px; z-index:10; position:relative;">STAGE 10</h2>
        <p class="stage-instruction" style="z-index:10; position:relative; background: rgba(0,0,0,0.6); padding: 5px 10px; border-radius: 5px; font-weight:bold;">다음 지시문을 읽고 알맞은 행동을 '순서대로' 실행하세요.</p>
        
        <div class="jargon-text" id="jargon-text" style="z-index:10; position:relative; margin-bottom:10px;">
            [절차 10-A]<br>
            귀하는 우선적으로 본 시설의 출입구 개방 장치를 물리적으로 인가동작(당김)하여야 하며,<br>
            이어서 외부로 향하는 보행로를 따라 이탈을 수행하여 최종적으로 본 탈출 시퀀스를 종료(귀가)해야 합니다.
        </div>
        
        <button id="aac-toggle-btn" class="neon-btn" style="margin-top: 15px; border-color: var(--neon-green); color: var(--neon-green); z-index:10; position:relative;">그림 기호 (AAC) 모드로 보기</button>
        
        <div class="aac-container" style="z-index:10; position:relative;">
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

class App {
    constructor() {
        this.gameContainer = document.getElementById('game-container');
        this.stageIndicator = document.getElementById('stage-indicator');
        this.startBtn = document.getElementById('start-btn');
        this.startScreen = document.getElementById('start-screen');
        this.stages = [
            null,
            createStage1,
            createStage2,
            createStage3,
            createStage4,
            createStage5,
            createStage6,
            createStage7,
            createStage8,
            createStage9,
            createStage10
        ];
        this.init();
    }
    init() {
        this.startBtn.addEventListener('click', () => {
            this.startScreen.classList.add('hidden');
            const bgm = document.getElementById('bgm');
            if (bgm) {
                bgm.volume = 0.3;
                bgm.play().catch(e => console.log("BGM error:", e));
            }
            this.loadStage(1);
        });
        store.subscribe((state) => {
            this.stageIndicator.textContent = `STAGE ${state.currentStage} / ${state.maxStage}`;
        });
    }
    loadStage(stageIndex) {
        this.gameContainer.innerHTML = '';
        store.setState({ currentStage: stageIndex });
        
        const bgm = document.getElementById('bgm');
        if (bgm) {
            if (stageIndex === 2 || stageIndex === 7) {
                bgm.volume = 0.02; // 청각장애 체험을 위해 아주 작은 소리로 변경
            } else {
                bgm.volume = 0.3; // 기본 볼륨 복귀
            }
        }

        if (stageIndex > store.getState().maxStage) {
            this.showEnding();
            return;
        }
        const stageConstructor = this.stages[stageIndex];
        const stageElement = stageConstructor(() => this.nextStage());
        this.gameContainer.appendChild(stageElement);
    }
    nextStage() {
        const nextIdx = store.getState().currentStage + 1;
        this.loadStage(nextIdx);
    }
    showEnding() {
        this.gameContainer.innerHTML = `
            <div class="stage-wrapper" style="text-align: center;">
                <h1 class="neon-title" style="color: var(--neon-pink); font-size: 3rem;">SYSTEM CLEARED</h1>
                <p style="font-size: 1.2rem; line-height: 1.8; margin-top: 20px;">
                    모든 장애물을 돌파했습니다.<br>
                    작은 배려(점자, 자막, 경사로, 쉬운 말, 안정 공간)가 누군가에게는<br>
                    세상과 소통하는 유일한 열쇠일 수 있습니다.<br>
                    우리가 함께 <strong>Barrier-Free</strong> 세상을 만들어가요!
                </p>
                <div style="margin-top: 40px; font-size: 5rem;">🌍</div>
            </div>
        `;
        this.stageIndicator.textContent = "MISSION COMPLETE";
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new App();
});
