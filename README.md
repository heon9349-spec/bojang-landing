# 보장분석 DB 수집 랜딩페이지

인스타그램/Threads 등에서 유입되는 모바일 트래픽을 대상으로, 무료 보장분석 상담 신청(DB)을 수집하는 정적 랜딩페이지입니다.

## 기술 스택
- 순수 HTML / CSS / Vanilla JS (빌드 도구 불필요)
- 폼 제출: `fetch()` → Google Apps Script 웹 앱 URL로 POST (`mode: 'no-cors'`)
- 배포: Vercel (정적 사이트)
- 모바일 퍼스트

## 파일 구조
```
/
├── index.html      # 페이지 마크업
├── style.css       # 스타일 (모바일 퍼스트)
├── script.js       # 폼 검증 / 제출 / 인터랙션
├── vercel.json     # 배포 설정 (보안 헤더 등)
└── README.md
```

## 설정값
- `script.js` 상단의 `GOOGLE_SCRIPT_URL` 상수에 Google Apps Script 웹 앱 URL을 입력합니다.
  ```js
  const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/.../exec";
  ```

## 폼 수집 항목
| 필드 | 타입 | 필수 |
|------|------|------|
| name | text | ✅ |
| phone | tel (010-XXXX-XXXX 검증) | ✅ |
| interests | checkbox 다중 (최소 1개) | ✅ |
| hasInsurance | radio (있음/없음/모름) | 선택 |
| consultMethod | radio (비대면 화상/방문/전화/카카오톡) | 선택 |
| privacyAgree | checkbox (개인정보 수집·이용 동의) | ✅ |
| marketingAgree | checkbox (마케팅 활용 동의) | 선택 |

> 개인정보 동의와 마케팅 동의는 **별도 체크박스**로 분리되어 있습니다.

## Google Apps Script 예시 (수신 측)
Apps Script 편집기에 아래 코드를 붙여넣고 **배포 → 새 배포 → 웹 앱**(액세스: 모든 사용자)으로 게시한 뒤, 발급된 `/exec` URL을 `script.js`에 넣습니다.

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date(),
    data.name,
    data.phone,
    data.interests,
    data.hasInsurance,
    data.consultMethod,
    data.privacyAgree,
    data.marketingAgree,
    data.pageUrl
  ]);
  return ContentService
    .createTextOutput(JSON.stringify({ result: "success" }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

## 배포 절차 (Vercel)
1. GitHub 레포에 push
2. [Vercel](https://vercel.com)에서 **Import** → 별도 빌드 설정 없이 배포(정적 사이트)
3. 배포 전 `script.js`의 `GOOGLE_SCRIPT_URL`이 실제 발급받은 URL로 교체되었는지 확인

## 로컬 미리보기
```bash
python3 -m http.server 8000
# http://localhost:8000 접속
```

## 준법(컴플라이언스) 체크 — 코드 범위 외
- [ ] 최종 게시 문구는 컴플라이언스 검토 후 게시
- [ ] 광고심의 필요 여부 별도 확인
- [ ] 설계사명/등록번호 등 표기 사항 최종 확인
