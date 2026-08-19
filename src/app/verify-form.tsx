"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";

// 본인 확인 입력값 검증 규칙 (Zod)
// 정확한 수험번호 형식은 학교 DB 연동 방식이 확정된 뒤(PLAN.md 3번) 다시 확인이 필요해서
// 지금은 "비어있지 않은지"만 검사한다.
const verifySchema = z.object({
  applicationNo: z
    .string()
    .trim()
    .min(1, "수험번호를 입력해주세요 / Enter your application number"),
  birthDate: z
    .string()
    .min(1, "생년월일을 입력해주세요 / Enter your date of birth"),
});

// 지원 상태 4단계 + 마감 표시 순서·문구 (/api/verify 응답의 status 값과 맞춰야 함)
const STAGES = [
  { code: "NOT_STARTED", ko: "작성 전", en: "Not Started" },
  { code: "WRITTEN", ko: "작성 완료", en: "Application Written" },
  { code: "SUBMITTED", ko: "서류 제출 완료", en: "Documents Submitted" },
  { code: "PAID", ko: "지원료 납부 완료", en: "Fee Paid" },
] as const;

const CHECKLIST_ICON: Record<string, string> = {
  SUBMITTED: "✅",
  MISSING: "❌",
  NOT_APPLICABLE: "➖",
};

type ChecklistItem = { name: string; state: "SUBMITTED" | "MISSING" | "NOT_APPLICABLE" };
type VerifySuccess = { status: string; checklist: ChecklistItem[] };

// 화면 단계: 입력 단계 / 결과 단계 — 같은 경로(/) 안에서 클라이언트 상태로만 전환한다
// (DESIGN.md 1번: 조회 결과를 URL에 담지 않아 수험번호가 URL에 노출되지 않게 함)
type Screen = "input" | "result";

// 본인 확인 입력 + 결과 화면 (클라이언트 컴포넌트).
// 운영 종료 여부 판단은 서버 컴포넌트인 page.tsx에서 먼저 하고,
// 종료 전일 때만 이 컴포넌트가 렌더링된다.
export default function VerifyForm() {
  const [screen, setScreen] = useState<Screen>("input");
  const [applicationNo, setApplicationNo] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    applicationNo?: string;
    birthDate?: string;
  }>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [verifyResult, setVerifyResult] = useState<VerifySuccess | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const parsed = verifySchema.safeParse({ applicationNo, birthDate });
    if (!parsed.success) {
      const errors: typeof fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof typeof errors;
        errors[key] = issue.message;
      }
      setFieldErrors(errors);
      setErrorMessage(null);
      return;
    }
    setFieldErrors({});
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(
          data.message ??
            "입력하신 정보를 다시 확인해주세요. / Please check your information again."
        );
        return;
      }

      setVerifyResult(data as VerifySuccess);
      setScreen("result");
    } catch {
      setErrorMessage(
        "일시적인 오류입니다. 잠시 후 다시 시도해주세요. / A temporary error occurred. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleSearchAgain() {
    setScreen("input");
    setVerifyResult(null);
    setErrorMessage(null);
    setApplicationNo("");
    setBirthDate("");
  }

  return (
    <div className="flex min-h-screen flex-1 items-center justify-center bg-background px-4 py-10">
      <main className="w-full max-w-sm rounded-2xl border border-black/5 bg-white p-6 shadow-sm sm:p-8">
        {screen === "input" ? (
          <>
            {/* 상단: 제목 (한국어 + 영어 병기) */}
            <header className="mb-6 text-center">
              <h1 className="text-xl font-bold text-crimson">
                고려대학교 외국인특별전형
                <br />
                지원 상태 조회
              </h1>
              <p className="mt-1 text-sm text-neutral-500">
                Korea University International Admission
                <br />
                Status Check
              </p>
            </header>

            {/* 가운데: 수험번호·생년월일 입력 + 조회 버튼 */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <div className="flex flex-col gap-1">
                <label htmlFor="applicationNo" className="text-sm font-medium text-neutral-700">
                  수험번호 <span className="text-neutral-400">/ Application No.</span>
                </label>
                <input
                  id="applicationNo"
                  name="applicationNo"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={applicationNo}
                  onChange={(e) => setApplicationNo(e.target.value)}
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-base focus:border-crimson focus:outline-none focus:ring-2 focus:ring-crimson/30"
                />
                {fieldErrors.applicationNo && (
                  <p className="text-xs text-red-600">{fieldErrors.applicationNo}</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="birthDate" className="text-sm font-medium text-neutral-700">
                  생년월일 <span className="text-neutral-400">/ Date of Birth</span>
                </label>
                <input
                  id="birthDate"
                  name="birthDate"
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-base focus:border-crimson focus:outline-none focus:ring-2 focus:ring-crimson/30"
                />
                {fieldErrors.birthDate && (
                  <p className="text-xs text-red-600">{fieldErrors.birthDate}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 rounded-lg bg-crimson px-4 py-2.5 text-base font-semibold text-white transition-colors hover:bg-crimson-dark disabled:opacity-60"
              >
                {submitting ? "조회 중… / Searching…" : "조회 / Search"}
              </button>
            </form>

            {/* 하단: 실패/오류 시에만 나타나는 안내 문구 + 국제처(OIA) 안내 */}
            {errorMessage && (
              <p className="mt-5 rounded-lg bg-red-50 p-3 text-center text-sm text-red-700">
                {errorMessage}
                <br />
                문의: 국제처(OIA) 이메일/전화 (확정 후 안내 예정)
                <br />
                Contact: OIA email/phone (to be announced)
              </p>
            )}
          </>
        ) : (
          verifyResult && (
            <ResultScreen
              applicationNo={applicationNo}
              result={verifyResult}
              onSearchAgain={handleSearchAgain}
            />
          )
        )}
      </main>
    </div>
  );
}

// 결과 단계 (DESIGN.md 1번 "결과 단계") — 지원 상태 4단계 + 서류 체크리스트
function ResultScreen({
  applicationNo,
  result,
  onSearchAgain,
}: {
  applicationNo: string;
  result: VerifySuccess;
  onSearchAgain: () => void;
}) {
  const isClosed = result.status === "CLOSED";
  const currentStageIndex = STAGES.findIndex((s) => s.code === result.status);
  const hasMissing = result.checklist.some((item) => item.state === "MISSING");

  return (
    <div>
      {/* 상단: 수험번호만 표시 (생년월일 등 다른 개인정보는 표시하지 않음) */}
      <p className="text-center text-sm text-neutral-500">
        수험번호 / Application No. <span className="font-medium text-neutral-800">{applicationNo}</span>
      </p>

      {/* 상단부: 지원 상태 표시 — 마감 후에는 단계와 무관하게 "마감"만 표시 */}
      <div className="mt-4">
        {isClosed ? (
          <div className="rounded-lg bg-neutral-100 p-4 text-center">
            <p className="text-lg font-bold text-crimson">마감 / Closed</p>
            <p className="mt-1 text-xs text-neutral-500">
              서류 제출 마감이 지났습니다. / The submission deadline has passed.
            </p>
          </div>
        ) : (
          <ol className="flex flex-col gap-2">
            {STAGES.map((stage, i) => {
              const isCurrent = i === currentStageIndex;
              return (
                <li
                  key={stage.code}
                  className={
                    "rounded-lg border px-3 py-2 text-sm " +
                    (isCurrent
                      ? "border-crimson bg-crimson/5 font-semibold text-crimson"
                      : "border-neutral-200 text-neutral-400")
                  }
                >
                  {isCurrent ? "▶ " : ""}
                  {stage.ko} <span className="text-xs">/ {stage.en}</span>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {/* 하단부: 제출 서류 체크리스트 (최대 10개, ✅/❌/➖) */}
      <div className="mt-5">
        <p className="mb-2 text-sm font-medium text-neutral-700">
          제출 서류 체크리스트 <span className="text-neutral-400">/ Document Checklist</span>
        </p>
        <ul className="flex flex-col gap-1.5">
          {result.checklist.slice(0, 10).map((item) => (
            <li
              key={item.name}
              className="flex items-center justify-between rounded-lg border border-neutral-200 px-3 py-2 text-sm"
            >
              <span>{item.name}</span>
              <span aria-hidden>{CHECKLIST_ICON[item.state]}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 최하단: 마감 전이고 미제출 서류가 있을 때만 제출 안내, 마감 후에는 마감 안내로 교체 */}
      {isClosed ? (
        <p className="mt-5 rounded-lg bg-neutral-50 p-3 text-center text-xs text-neutral-500">
          제출 기간이 종료되었습니다. / The submission period has ended.
        </p>
      ) : (
        hasMissing && (
          <p className="mt-5 rounded-lg bg-amber-50 p-3 text-center text-xs text-amber-700">
            미제출 서류는 유웨이어플라이 사이트에서 제출하세요.
            <br />
            Please submit missing documents via the Uwayapply site.
          </p>
        )
      )}

      <button
        type="button"
        onClick={onSearchAgain}
        className="mt-5 w-full rounded-lg border border-crimson px-4 py-2 text-sm font-medium text-crimson transition-colors hover:bg-crimson/5"
      >
        다시 조회 / Search again
      </button>
    </div>
  );
}
