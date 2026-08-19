import VerifyForm from "./verify-form";

// 운영 종료(합격자 발표 등) 시점 확인 — .env의 SERVICE_END_DATE 값만 보고 판단하며
// 코드에는 날짜를 하드코딩하지 않는다 (DESIGN.md 5번, PLAN.md 15번).
// 서버 전용 환경변수라 서버 컴포넌트인 여기서만 읽을 수 있어, page.tsx를
// 서버 컴포넌트로 두고 실제 입력/결과 화면은 별도 클라이언트 컴포넌트(verify-form.tsx)로 분리했다.
function isServiceEnded(): boolean {
  const endDate = process.env.SERVICE_END_DATE;
  if (!endDate) return false;
  return Date.now() > new Date(endDate).getTime();
}

export default function Page() {
  if (isServiceEnded()) {
    return (
      <div className="flex min-h-screen flex-1 items-center justify-center bg-background px-4 py-10">
        <main className="w-full max-w-sm rounded-2xl border border-black/5 bg-white p-6 text-center shadow-sm sm:p-8">
          <h1 className="text-lg font-bold text-crimson">
            서비스 종료 <span className="text-neutral-400">/ Service Ended</span>
          </h1>
          <p className="mt-3 text-sm text-neutral-600">
            이번 시즌 지원 상태 조회 서비스가 종료되었습니다.
            <br />
            합격자 발표는 OIA 공지를 확인해주세요.
          </p>
          <p className="mt-2 text-sm text-neutral-600">
            This season&apos;s admission status check service has ended.
            <br />
            Please check the OIA announcement for results.
          </p>
        </main>
      </div>
    );
  }

  return <VerifyForm />;
}
