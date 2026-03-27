const gameContainer = document.getElementById('game-container');
const feedback = document.getElementById('feedback');
const scoreDisplay = document.getElementById('score');
const comboDisplay = document.getElementById('combo');
const startBtn = document.getElementById('start-btn');

let score = 0;
let combo = 0;
let isPlaying = false;
let notes = [];
const NOTE_SPEED = 6; // 난이도 조절: 숫자가 클수록 빠름
const JUDGMENT_X = 80; // 판정선 위치 (px)

// 판정 범위 설정
const MARGINS = { PERFECT: 20, GOOD: 45, OK: 70 };

function createNote() {
    if (!isPlaying) return;
    const note = document.createElement('div');
    note.className = 'note';
    gameContainer.appendChild(note);
    notes.push({
        el: note,
        x: 600, // 시작 위치
        hit: false
    });
    
    // 리듬 세상 특유의 불규칙한 노드 생성 로직 (어렵게!)
    const nextTick = Math.random() > 0.7 ? 400 : 800; 
    setTimeout(createNote, nextTick);
}

function update() {
    if (!isPlaying) return;

    for (let i = notes.length - 1; i >= 0; i--) {
        let note = notes[i];
        note.x -= NOTE_SPEED;
        note.el.style.left = note.x + 'px';

        // 노트를 놓쳤을 때 (Miss)
        if (note.x < -50 && !note.hit) {
            handleFeedback('MISS');
            note.el.remove();
            notes.splice(i, 1);
            combo = 0;
            updateUI();
        }
    }
    requestAnimationFrame(update);
}

function handleInput() {
    if (!isPlaying || notes.length === 0) return;

    // 판정선에 가장 가까운 노트 찾기
    const targetNote = notes[0];
    const distance = Math.abs(targetNote.x - JUDGMENT_X);

    if (distance < MARGINS.OK) {
        if (distance < MARGINS.PERFECT) {
            handleFeedback('PERFECT');
            score += 100 + (combo * 10);
        } else if (distance < MARGINS.GOOD) {
            handleFeedback('GOOD');
            score += 50;
        } else {
            handleFeedback('OK');
            score += 10;
        }
        combo++;
        targetNote.hit = true;
        targetNote.el.remove();
        notes.shift();
    } else {
        // 생으로 눌렀을 때 벌칙 (Over-press)
        combo = 0;
        handleFeedback('TOO EARLY!');
    }
    updateUI();
}

function handleFeedback(text) {
    feedback.innerText = text;
    feedback.classList.remove('perfect-hit');
    void feedback.offsetWidth; // 리플로우 강제 발생 (애니메이션 재시작)
    if (text === 'PERFECT') feedback.classList.add('perfect-hit');
}

function updateUI() {
    scoreDisplay.innerText = score;
    comboDisplay.innerText = combo;
}

startBtn.addEventListener('click', () => {
    isPlaying = true;
    startBtn.style.display = 'none';
    feedback.innerText = 'GO!';
    createNote();
    update();
});

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault(); // 스크롤 방지
        handleInput();
    }
});

// 모바일 대응
gameContainer.addEventListener('touchstart', (e) => {
    e.preventDefault();
    handleInput();
});