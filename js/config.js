// 점령전 설정 파일
// ------------------------------------------------------------
// firebase 가 null 이면 "로컬 테스트 모드"로 동작합니다.
//   - 한 컴퓨터 한 브라우저 안에서 탭 여러 개를 열어 시험해 볼 수 있습니다.
//   - 폰끼리 연결되지는 않습니다.
// 실제 행사에서는 README.md 안내대로 Firebase 프로젝트를 만들고
// 아래 firebase: { ... } 에 설정값을 붙여 넣으세요.
// ------------------------------------------------------------
window.JR_CONFIG = {
  firebase: {
    apiKey: "AIzaSyDxyNp-D2XaoSetbV9MR9ReDw2mag_ckbo",
    authDomain: "jeomryeong-2027.firebaseapp.com",
    databaseURL: "https://jeomryeong-2027-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "jeomryeong-2027",
    appId: "1:100330504849:web:7f62a6d75a21ca2eda3530",
  },
  // 로컬 테스트 모드로 되돌리려면 위 firebase: { ... } 를 firebase: null, 로 바꾸세요.

  // 관리자 비밀번호의 지문(SHA-256). 비밀번호 자체는 코드에 적지 않습니다.
  // 비밀번호를 바꾸려면: 관리자 화면 맨 아래 「비밀번호 지문 만들기」에 새 비밀번호를 넣고,
  // 나온 값을 아래 따옴표 안에 붙여 넣은 뒤 GitHub에 다시 올립니다.
  // 관리자 화면과 인쇄물 화면이 이 비밀번호로 잠깁니다.
  adminHash: "d018b2cf49769fbd21e31424f2d62967cbc76bb9c2bf36d25293e9d01d015061",

  // 행사 목록. 행사마다 기록 공간이 나뉩니다.
  events: [
    { id: "busan-2027", name: "부산사상교회 (1/25~26)" },
    { id: "nambu-2027", name: "남부교회 (2/1)" },
    { id: "garak-2027", name: "가락동교회 (2/2)" },
    { id: "test", name: "테스트" },
  ],
};
