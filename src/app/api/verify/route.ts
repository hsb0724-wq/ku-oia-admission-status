import { NextResponse } from "next/server";
import { z } from "zod";

// 요청 형식 검증 — 화면 쪽(page.tsx)과 동일하게 "비어있지 않은지"만 검사한다.
const requestSchema = z.object({
  applicationNo: z.string().trim().min(1),
  birthDate: z.string().min(1),
});

// ── 목업(mock) 데이터베이스 ──────────────────────────────────────────
// 학교 DB 접속 방식이 아직 확정되지 않아서(PLAN.md 리스크 항목 참고), 실제 DB 대신
// 이 배열로 조회 결과를 흉내낸다. 실제 DB 연동이 확정되면 findMockApplicant 함수만
// 실제 조회 함수로 교체하면 되도록, 아래 로직을 이 함수 하나로 감싸 두었다.
type ApplicationStage = "NOT_STARTED" | "WRITTEN" | "SUBMITTED" | "PAID";
type ChecklistState = "SUBMITTED" | "MISSING" | "NOT_APPLICABLE";

const MOCK_APPLICANTS: Array<{
  applicationNo: string;
  birthDate: string;
  stage: ApplicationStage;
  submittedItems: string[]; // CHECKLIST_ITEMS 중 실제 제출된 항목 이름
  notApplicableItems: string[]; // CHECKLIST_ITEMS 중 "해당없음"인 항목 이름
}> = [
  {
    applicationNo: "20260001",
    birthDate: "2000-01-01",
    stage: "PAID",
    submittedItems: ["사진", "자기소개서", "학력증명서", "개인정보동의서"],
    notApplicableItems: ["아포스티유/공증서류"],
  },
  {
    applicationNo: "20260002",
    birthDate: "1999-05-05",
    stage: "SUBMITTED",
    submittedItems: ["사진", "자기소개서"],
    notApplicableItems: [],
  },
  {
    applicationNo: "20260003",
    birthDate: "2001-03-15",
    stage: "WRITTEN",
    submittedItems: [],
    notApplicableItems: [],
  },
];

function findMockApplicant(applicationNo: string, birthDate: string) {
  return MOCK_APPLICANTS.find(
    (a) => a.applicationNo === applicationNo && a.birthDate === birthDate
  );
}

// 서류 제출 마감(.env SUBMISSION_DEADLINE) 이후인지 확인 — 지나면 단계와 무관하게 "마감"
function isPastDeadline(): boolean {
  const deadline = process.env.SUBMISSION_DEADLINE;
  if (!deadline) return false;
  return Date.now() > new Date(deadline).getTime();
}

// 체크리스트 항목 목록(.env CHECKLIST_ITEMS, JSON 배열)을 읽어온다
function getChecklistItemNames(): string[] {
  try {
    const raw = process.env.CHECKLIST_ITEMS;
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const INVALID_CREDENTIAL_RESPONSE = {
  error: "INVALID_CREDENTIAL",
  message: "입력하신 정보를 다시 확인해주세요. / Please check your information again.",
} as const;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "SERVER_ERROR", message: "일시적인 오류입니다. / A temporary error occurred." },
      { status: 500 }
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(INVALID_CREDENTIAL_RESPONSE, { status: 401 });
  }

  const applicant = findMockApplicant(parsed.data.applicationNo, parsed.data.birthDate);
  if (!applicant) {
    return NextResponse.json(INVALID_CREDENTIAL_RESPONSE, { status: 401 });
  }

  const status = isPastDeadline() ? "CLOSED" : applicant.stage;

  const checklist = getChecklistItemNames().map((name) => {
    let state: ChecklistState = "MISSING";
    if (applicant.notApplicableItems.includes(name)) state = "NOT_APPLICABLE";
    else if (applicant.submittedItems.includes(name)) state = "SUBMITTED";
    return { name, state };
  });

  return NextResponse.json({ status, checklist });
}
