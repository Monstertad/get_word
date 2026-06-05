// 앱의 핵심 컴포넌트. 세 가지 화면 상태를 관리함:
//   1. 업로드 화면: 파일을 아직 올리지 않은 초기 상태
//   2. 카드 화면:   플래시카드를 한 장씩 테스트하는 상태
//   3. 결과 화면:   덱을 모두 소진했을 때의 요약 상태

import { useState } from 'react';
import { parseFile } from './parseFile';
import { shuffle } from './shuffle';
import './style.css';

export default function App() {
  // deck: 현재 테스트 중인 카드 배열. 파일 업로드 또는 오답 복습 시 갱신됨.
  const [deck, setDeck] = useState([]);

  // currentIndex: deck 배열에서 지금 보여주는 카드의 위치.
  const [currentIndex, setCurrentIndex] = useState(0);

  // isFlipped: 카드가 뒤집혀 있는지 여부. false=앞면(단어), true=뒷면(뜻).
  const [isFlipped, setIsFlipped] = useState(false);

  // wrongCards: 이번 세션에서 "몰라요"를 누른 카드들을 모아두는 배열.
  // 세션이 끝난 뒤 오답 복습 덱으로 재사용됨.
  const [wrongCards, setWrongCards] = useState([]);

  // finished: 덱의 마지막 카드까지 답변을 완료했는지 여부. true이면 결과 화면 표시.
  const [finished, setFinished] = useState(false);

  // isWrongMode: 현재 오답 복습 모드인지 표시. 화면 상단에 배지로 안내하기 위해 사용.
  const [isWrongMode, setIsWrongMode] = useState(false);

  // 현재 보여주는 카드 객체. { front: "apple", back: "사과" } 형태.
  const current = deck[currentIndex];

  // ─── 이벤트 핸들러 ───────────────────────────────────────────────────────────

  // 파일 선택 시 호출. 파싱 후 셔플해서 새 덱으로 시작.
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const cards = await parseFile(file);
      startDeck(shuffle(cards), false);
    } catch (err) {
      alert(err.message);
    }

    // 같은 파일을 다시 올릴 수 있도록 input 값을 초기화.
    e.target.value = '';
  };

  // 새 덱을 시작할 때 공통으로 사용하는 초기화 함수.
  // wrongMode: 오답 복습 모드이면 true.
  const startDeck = (cards, wrongMode) => {
    setDeck(cards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setWrongCards([]);
    setFinished(false);
    setIsWrongMode(wrongMode);
  };

  // 카드 클릭 시 앞면에서 뒷면으로 뒤집기. 이미 뒤집혔으면 무시.
  const handleFlip = () => {
    if (!isFlipped) setIsFlipped(true);
  };

  // "알아요" / "몰라요" 버튼 클릭 시 다음 카드로 이동.
  // correct: true이면 정답, false이면 오답(wrongCards에 추가).
  const handleAnswer = (correct) => {
    // 오답이면 현재 카드를 wrongCards 목록에 추가.
    const updatedWrong = correct ? wrongCards : [...wrongCards, current];

    if (currentIndex + 1 >= deck.length) {
      // 마지막 카드였으면 결과 화면으로 전환.
      setWrongCards(updatedWrong);
      setFinished(true);
    } else {
      // 다음 카드로 이동하고 카드를 앞면으로 되돌림.
      setWrongCards(updatedWrong);
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
    }
  };

  // 결과 화면에서 "오답 다시 보기" 클릭 시 오답만 모아 새 덱 시작.
  const handleReviewWrong = () => {
    startDeck(shuffle([...wrongCards]), true);
  };

  // 현재 덱을 다시 셔플해서 처음부터 시작.
  const handleRestart = () => {
    startDeck(shuffle([...deck]), isWrongMode);
  };

  // ─── 화면 분기 ────────────────────────────────────────────────────────────────

  // 1. 업로드 화면: deck이 비어있을 때
  if (deck.length === 0) {
    return (
      <div className="container">
        <h1>Vocab Flashcard</h1>
        <p className="subtitle">JSON 파일을 업로드하면 플래시카드 테스트를 시작합니다.</p>

        {/*
          label로 input을 감싸면 label 클릭 시 file input이 열림.
          input을 hidden으로 숨겨서 버튼처럼 보이게 하는 패턴.
        */}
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

  // 2. 결과 화면: 덱을 모두 소진했을 때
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
          {/* 오답이 있을 때만 오답 복습 버튼 표시 */}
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

  // 3. 카드 화면: 플래시카드 테스트 진행 중
  return (
    <div className="container">
      {/* 오답 복습 모드일 때 상단에 배지 표시 */}
      {isWrongMode && <div className="mode-badge">오답 복습</div>}

      {/* 진행률: 현재 몇 번째 카드인지 텍스트와 바 형태로 표시 */}
      <div className="progress">
        <div className="progress-text">{currentIndex + 1} / {deck.length}</div>
        <div className="progress-bar">
          {/*
            width를 인라인 스타일로 동적으로 계산.
            (현재 인덱스 + 1) / 전체 개수 * 100 = 진행 퍼센트.
          */}
          <div
            className="progress-fill"
            style={{ width: `${((currentIndex + 1) / deck.length) * 100}%` }}
          />
        </div>
      </div>

      {/*
        카드 플립 애니메이션:
        - .card-container에 perspective를 줘서 3D 공간감을 생성.
        - .card에 isFlipped 상태에 따라 'flipped' 클래스를 추가/제거.
        - CSS에서 .card.flipped { transform: rotateY(180deg) } 로 뒤집힘.
        - .card-front와 .card-back은 backface-visibility: hidden으로 뒷면이 비치지 않게 함.
        - .card-back은 미리 rotateY(180deg) 되어 있어 카드가 뒤집히면 앞을 향하게 됨.
      */}
      <div className="card-container" onClick={handleFlip}>
        <div className={`card ${isFlipped ? 'flipped' : ''}`}>
          <div className="card-front">{current.front}</div>
          <div className="card-back">{current.back}</div>
        </div>
        {/* 뒤집기 전에만 힌트 문구 표시 */}
        {!isFlipped && <p className="flip-hint">클릭하여 뒤집기</p>}
      </div>

      {/* 카드를 뒤집은 후에만 답변 버튼 표시. 뒤집기 전엔 버튼을 숨겨 순서를 강제. */}
      {isFlipped && (
        <div className="answer-btns">
          <button className="btn btn-wrong" onClick={() => handleAnswer(false)}>
            몰라요
          </button>
          <button className="btn btn-correct" onClick={() => handleAnswer(true)}>
            알아요
          </button>
        </div>
      )}
    </div>
  );
}
