# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요
- 무엇: 고려대학교 외국인특별전형 지원자를 위한 **지원 상태 조회 웹앱**
- 왜: 서류가 잘 제출·접수되었는지 확인할 곳이 없어 불안해하는 외국인 유학생의 문제 해결 (문의 반복 발생 방지)
- 사용자: 고려대 학부 외국인특별전형에 지원한 외국인 유학생 (별도 회원가입 없음)
- 운영 기간: 지원서 접수 시작(2026.8.3) ~ 합격자 발표
- 근거 문서: [PRD.md](PRD.md) (전체 기획서), [prd_lite.md](prd_lite.md) (요약본), [PLAN.md](PLAN.md) (작업 계획), [DESIGN.md](DESIGN.md) (화면·데이터흐름·기술 설계) — 요구사항이 불명확할 때 이 파일들을 먼저 확인할 것

## 현재 상태 (중요)
이 저장소에는 아직 코드가 없다. `my-app/`(이 CLAUDE.md가 위치한 폴더)에는 `PRD.md`, `prd_lite.md`, `PLAN.md`, `DESIGN.md`, `.env`, `.gitignore`만 존재하고 Next.js 프로젝트는 아직 초기화되지 않았다.

실제 작업 순서는 [PLAN.md](PLAN.md)의 "작업 순서" 섹션을 따른다 (여기에 중복해서 적지 않음 — 순서가 바뀌면 PLAN.md만 갱신할 것). 화면 구성·데이터 흐름·기술 선택 등 구현 방식은 [DESIGN.md](DESIGN.md)를 따른다.

**Next.js 프로젝트를 초기화한 뒤에는 이 CLAUDE.md에 실제 build/dev/lint/test 명령어(package.json 스크립트 기준)를 반드시 추가할 것.**

## 기술 스택 (고정 — 변경 제안 금지)
- Next.js — 화면(프론트)과 API Route(백엔드)를 한 프로젝트에서 처리. PRD에 정해진 스택이므로 **다른 프레임워크로 바꾸거나 마이그레이션을 제안하지 않는다.**
- 배포: Vercel, 도메인은 `oia.korea.ac.kr` 하위 경로/서브도메인
- 예상 트래픽: 동시 접속 수천 명 규모 대비 필요

## 반드시 지켜야 할 도메인 규칙
아래 규칙은 PRD에 명시된 제약이며, 관련 코드를 작성/수정할 때 임의로 완화하거나 확장하지 않는다.

### 지원 상태 조회
- 상태는 **"작성 전 / 작성 완료 / 서류 제출 완료 / 지원료 납부 완료"** 4단계만 노출한다. 심사·합격 결과 등 그 이후 단계는 절대 표시하지 않는다.
- 서류 제출 마감(현재 시즌 기준 2026.9.7 17:00 KST) 이후에는 자동으로 "마감" 상태로 전환한다. **마감일은 다음 시즌에도 재사용되므로 코드에 하드코딩하지 말고 설정값(환경변수 등)으로 관리한다.**
- 조회 결과가 없거나 오류가 발생하면 국제처(OIA) 이메일/전화번호를 화면에 안내한다.

### 제출 서류 체크리스트
- 서류 항목은 모집요강에 실제 명시된 것만 사용한다(사진, 자기소개서, 학력증명서, 개인정보동의서, 해당자의 경우 아포스티유/공증서류 등). 임의로 추가·삭제하지 않는다.
- 화면에는 최대 10개 항목까지만 표시한다.

### 인증 / 개인정보 (보안 관련)
- 별도 회원가입 없이 **수험번호 + 생년월일**로만 본인 확인한다.
- 화면에는 수험번호만 노출하고, 생년월일 등 그 외 개인정보는 표시하지 않는다.
- 조회 결과·개인정보를 이 앱의 별도 DB에 저장하지 않는다 — 매 요청마다 학교 자체 DB(Uwayapply 연동 데이터 반영)를 실시간으로 조회만 한다.
- 인증 시도 횟수 제한은 현재 두지 않는다(남용 사례 발생 시 별도 재검토 예정이므로, 요청 없이 임의로 rate limit을 추가하지 않는다).

### 화면 / 디자인
- 언어: 한국어 + 영어 병기.
- 메인 색상: 고려대학교 상징색인 크림슨 계열.
- **모바일 화면을 기준으로 우선 설계**한다 (외국인 학생 다수가 휴대폰으로 확인).
- 톤앤매너: 깔끔하고 신뢰감 있는 관공서/대학 행정 서비스 느낌.

## 범위 (Scope)
- 이번 개발 범위는 "지원 상태 조회"와 "제출 서류 체크리스트" **이 2개 기능뿐**이다.
- 고려대학교 외국인특별전형 외의 다른 대학·다른 전형은 다루지 않는다.
- 서류 보완/제출 자체는 이 앱에서 처리하지 않는다(유웨이어플라이 지원 사이트에서 진행) — 이 앱은 조회 전용이다.
- 새 기능 추가 요청이 들어와도 위 범위를 벗어나면 먼저 사용자에게 확인한다.

## 작업 방식 (Working Rules)

- **언어**: 모든 설명과 주석은 한국어로 작성한다.
- **파일 위치**: 새 파일은 `my-app` 폴더 안에만 만든다.
- **코드 변경 보고**: 코드를 바꾸면 반드시 무엇을 왜 바꿨는지 한 줄로 알려준다.
- **비밀 정보 관리**: `.env` 등 비밀 정보 파일과 `node_modules` 폴더는 `.gitignore`에 등록해 두고 절대 커밋하지 않는다.
- **외부 서비스 인증**: 토큰 값을 사용자에게 묻거나 채팅에 출력하지 말고, `.env`에 있는 값을 읽어서 사용한다.
  - 예: Supabase를 쓸 상황이 생기면 Supabase CLI를 설치해 `.env`의 `SUPABASE_ACCESS_TOKEN`으로 작업한다.
  - 예: Vercel 작업(배포 등)이 필요하면 Vercel CLI를 설치해 `.env`의 `VERCEL_TOKEN`으로 인증해 작업한다.
- **파일 삭제**: 파일을 지워야 할 때는 바로 삭제하지 않는다. `trash-can` 폴더를 만들어 그 안으로 옮겨만 두고, 작업이 끝난 뒤 사용자가 직접 확인하고 삭제한다.
- **서브에이전트 활용**: 이미 설치된 서브에이전트는 필요할 때마다 적극 활용한다.

## 작업 절차 (검증 루프)

코드를 바꿀 때는 아래 순서를 하나의 루프로 삼아, 통과할 때까지 반복한다. 임의로 건너뛰지 않는다.

1. **변경한다** — 요청받은 범위 안에서 코드를 수정한다.
2. **결과를 직접 확인한다** — 브라우저로 열어보거나 직접 실행해서 실제로 동작하는지 확인한다. 코드만 보고 "될 것 같다"고 넘어가지 않는다.
3. **스스로 코드 리뷰한다** — 방금 바꾼 코드를 다시 읽으며 위의 도메인 규칙·작업 방식·범위를 어기지 않았는지, 버그나 허점은 없는지 점검한다.
4. **문제가 있으면 고치고 다시 1)로 돌아간다** — 확인이나 리뷰에서 문제가 발견되면 바로 수정하고 루프를 처음부터 다시 돈다.
5. **통과하면** 무엇을 왜 바꿨는지 한 줄로 요약해서 알려준다.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
