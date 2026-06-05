// Shuffle an array of words.
// Fisher-Yates 알고리즘: 배열을 균등하게 무작위로 섞는 표준적인 방법.
// 단순히 Math.random()으로 sort하는 방식은 편향(bias)이 생기기 때문에 이 알고리즘을 사용함.

/**
 * 배열을 제자리에서 섞지 않고 새 배열로 반환한다.
 * @param {Array} arr - 원본 배열
 * @returns {Array} 새로운 섞인 배열
 */
export function shuffle(arr) {
  // 원본 배열을 변경하지 않도록 복사본을 만듦.
  const a = [...arr];

  // 뒤에서부터 순회하며 현재 위치(i)와 0~i 사이의 임의 위치(j)를 교환.
  // 예: 길이 4인 배열이면 i=3→2→1 순서로 진행.
  for (let i = a.length - 1; i > 0; i--) {
    // 0 이상 i 이하의 정수를 랜덤으로 선택.
    const j = Math.floor(Math.random() * (i + 1));

    // 구조 분해 할당으로 두 요소를 교환 (임시 변수 없이).
    [a[i], a[j]] = [a[j], a[i]];
  }

  return a;
}
