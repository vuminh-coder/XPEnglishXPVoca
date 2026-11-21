import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function VoiceTutorResultRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ sessionId?: string }>;
}) {
  const params = await searchParams;
  const sid = params?.sessionId;
  redirect(
    sid
      ? `/ai/conversation/result?sessionId=${encodeURIComponent(sid)}`
      : "/ai/conversation/result"
  );
}
