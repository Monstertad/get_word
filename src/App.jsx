// 앱의 핵심 컴포넌트. 세 가지 화면 상태를 관리함:
//   1. 업로드 화면: 파일을 아직 올리지 않은 초기 상태
//   2. 카드 화면:   플래시카드를 한 장씩 테스트하는 상태
//   3. 결과 화면:   덱을 모두 소진했을 때의 요약 상태

import { useState } from 'react';
import { parseFile } from './parseFile';
import { shuffle } from './shuffle';
import './style.css';

export default function App() {
  const [deck, setDeck] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // instant: true이면 카드 전환 시 CSS transition을 끔.
  // 이유: 답변 후 다음 카드로 넘어갈 때, 카드가 앞면으로 돌아오는
  // 0.45초 애니메이션 도중 새 카드의 뒷면(정답)이 잠깐 보이는 현상을 막기 위함.
  const [instant, setInstant] = useState(false);

  const [wrongCards, setWrongCards] = useState([]);
  const [finished, setFinished] = useState(false);
  const [isWrongMode, setIsWrongMode] = useState(false);

  const current = deck[currentIndex];

  // ─── 이벤트 핸들러 ───────────────────────────────────────────────────────────

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const cards = await parseFile(file);
      startDeck(shuffle(cards), false);
    } catch (err) {
      alert(err.message);
    }
    e.target.value = '';
  };

  const startDeck = (cards, wrongMode) => {
    setDeck(cards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setInstant(false);
    setWrongCards([]);
    setFinished(false);
    setIsWrongMode(wrongMode);
  };

  const handleFlip = () => {
    if (!isFlipped) setIsFlipped(true);
  };

  const handleAnswer = (correct) => {
    const updatedWrong = correct ? wrongCards : [...wrongCards, current];

    if (currentIndex + 1 >= deck.length) {
      setWrongCards(updatedWrong);
      setFinished(true);
    } else {
      // [버그 수정] 다음 카드의 뒷면이 보이는 현상 방지:
      //   1. instant = true  → CSS transition: none 적용 (즉시 앞면으로 스냅)
      //   2. isFlipped = false, currentIndex++ → 새 카드를 앞면으로 렌더링
      //   3. requestAnimationFrame 두 번 → 브라우저가 새 프레임을 그린 뒤
      //      instant = false 로 되돌려 다음 사용자 클릭에는 애니메이션 복원
      setInstant(true);
      setIsFlipped(false);
      setWrongCards(updatedWrong);
      setCurrentIndex(currentIndex + 1);
      requestAnimationFrame(() => requestAnimationFrame(() => setInstant(false)));
    }
  };

  const handleReviewWrong = () => {
    startDeck(shuffle([...wrongCards]), true);
  };

  const handleRestart = () => {
    startDeck(shuffle([...deck]), isWrongMode);
  };

  // ─── 화면 분기 ────────────────────────────────────────────────────────────────

  // 1. 업로드 화면
  if (deck.length === 0) {
    return (
      <div className="container">
        <h1>Vocab Flashcard</h1>
        <p className="subtitle">JSON 파일을 업로드하면 플래시카드 테스트를 시작합니다.</p>
        <label className="upload-btn">
          파일 선택
          <input type="file" accept=".json" onChange={handleFileUpload} hidden />
        </label>
        <div className="format-hint">
          <p className="format-hint-title">파일 형식</p>
          <pre>{`{\n  "apple": "사과",\n  "banana": "바나나"\n}`}</pre>
        </div>
      </div>
    );
  }

  // 2. 결과 화면
  if (finished) {
    const total = deck.length;
    const wrongCount = wrongCards.length;
    const correctCount = total - wrongCount;
    return (
      <div className="container">
        <h1>완료!</h1>
        <p className="result-text">
          {total}개 중 <span className="correct-count">{correctCount}개</span> 정답,{' '}
          <span className="wrong-count">{wrongCount}개</span> 오답
        </p>
        <div className="btn-group">
          {wrongCount > 0 && (
            <button className="btn btn-primary" onClick={handleReviewWrong}>
              오답 다시 보기 ({wrongCount})
            </button>
          )}
          <button className="btn" onClick={handleRestart}>
            처음부터 다시
          </button>
          <label className="btn btn-secondary">
            새 파일 업로드
            <input type="file" accept=".json" onChange={handleFileUpload} hidden />
          </label>
        </div>
      </div>
    );
  }

  // 3. 카드 화면
  return (
    <div className="container">
      {isWrongMode && <div className="mode-badge">오답 복습</div>}

      <div className="progress">
        <div className="progress-text">{currentIndex + 1} / {deck.length}</div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${((currentIndex + 1) / deck.length) * 100}%` }}
          />
        </div>
      </div>

      {/*
        instant 클래스: CSS에서 transition: none 을 적용해 즉시 스냅.
        flip-hint를 카드 앞면 안에 배치한 이유: 카드 외부에 두면 뒤집을 때
        힌트가 사라지면서 레이아웃 높이가 변해 카드가 위아래로 튀는 현상이 생김.
      */}
      <div className="card-container" onClick={handleFlip}>
        <div className={`card${isFlipped ? ' flipped' : ''}${instant ? ' instant' : ''}`}>
          <div className="card-front">
            <span className="card-word">{current.front}</span>
            <span className="flip-hint">클릭하여 뒤집기</span>
          </div>
          <div className="card-back">
            <span className="card-word">{current.back}</span>
          </div>
        </div>
      </div>

      {/*
        [레이아웃 안정화] 조건부 렌더링 대신 항상 DOM에 두고 visibility로 제어.
        이유: 조건부 렌더링이면 버튼이 나타날 때 레이아웃이 밀려 카드 위치가 바뀜.
        visibility: hidden은 공간을 유지하면서 화면에서만 숨김.
        pointer-events: none으로 숨겨진 버튼이 클릭되지 않도록 막음.
      */}
      <div className={`answer-btns${isFlipped ? '' : ' hidden'}`}>
        <button className="btn btn-wrong" onClick={() => handleAnswer(false)}>
          몰라요
        </button>
        <button className="btn btn-correct" onClick={() => handleAnswer(true)}>
          알아요
        </button>
      </div>
    </div>
  );
}
