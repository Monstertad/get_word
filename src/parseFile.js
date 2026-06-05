// "apple": "사과" 형태의 JSON 데이터를 { front: "apple", back: "사과" } 형식으로 변환.
// 플래시카드 앞면(front)과 뒷면(back)이라는 통일된 구조로 바꿔 App.jsx가 포맷에 신경 쓸 필요 없게 함.

/**
 * 업로드된 JSON 파일을 읽어서 카드 배열로 변환한다.
 * @param {File} file - 사용자가 선택한 .json 파일 객체
 * @returns {Promise<Array<{front: string, back: string}>>} 카드 배열
 */
export function parseFile(file) {
  // FileReader: 브라우저 내장 API. 파일을 서버 전송 없이 클라이언트에서 직접 읽을 수 있게 해줌.
  // 이 앱이 백엔드 없이 동작할 수 있는 핵심 이유.
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    // 파일 읽기가 완료되면 호출되는 콜백.
    reader.onload = (e) => {
      try {
        // e.target.result: 파일의 텍스트 내용. JSON.parse로 객체로 변환.
        const json = JSON.parse(e.target.result);

        // Object.entries: { apple: "사과", banana: "바나나" } → [["apple","사과"], ["banana","바나나"]]
        // map으로 각 쌍을 플래시카드 객체로 변환.
        const cards = Object.entries(json).map(([front, back]) => ({ front, back }));

        if (cards.length === 0) {
          reject(new Error('카드가 없습니다.'));
        } else {
          resolve(cards);
        }
      } catch {
        // JSON.parse 실패 시 (파일 형식이 JSON이 아닌 경우).
        reject(new Error('유효하지 않은 JSON 형식입니다.'));
      }
    };

    // 파일 읽기 자체가 실패한 경우 (파일 권한 문제 등).
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));

    // 파일을 텍스트로 읽기 시작. 완료되면 위의 onload가 호출됨.
    reader.readAsText(file);
  });
}
