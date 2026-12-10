# 소단위전공 운영 의견조사 (연성대학교 교무처)

재학생 의견조사와 학과 수요조사·CQI 두 개의 설문 페이지입니다.

- 학생용: `index.html` (사이트 루트 `/`)
- 학과용: `dept/index.html` (`/dept/`)
- 로고: `logo.png`
- 응답 수집 스크립트: `Code.gs` (구글 Apps Script)

## 응답 수집 연결
1. 구글 스프레드시트 → 확장 프로그램 ▸ Apps Script 에 `Code.gs` 붙여넣기
2. 배포 ▸ 새 배포 ▸ 웹 앱 (실행: 나, 액세스: 모든 사용자) → `…/exec` 주소 발급
3. `index.html` 과 `dept/index.html` 의 `CONFIG.ENDPOINT` 에 그 주소 입력

관리자 경과 보기 비밀번호: 1464 (화면 보호용, 데이터 보안용 아님)
