# 소단위전공 운영 의견조사 (연성대학교 교무처)

- 학생용: `/` (`index.html`)
- 학과용: `/dept/` (`dept/index.html`)
- 응답 저장: 버셀 서버 함수 `api/submit.js` → 버셀 저장소(Upstash Redis)
- 경과 보기·엑셀 다운로드: `api/responses.js` (비밀번호를 서버에서 확인)

## 처음 한 번 설정 (버셀)
1. 버셀 프로젝트 → Storage → Create Database → Upstash for Redis(무료) → 이 프로젝트에 Connect
2. 다시 배포(Redeploy)하면 저장이 시작됩니다.

관리자 비밀번호 기본값 1464. 바꾸려면 버셀 환경변수 `ADMIN_PW` 를 추가하세요.
