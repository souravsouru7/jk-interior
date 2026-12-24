import { shortProfile } from "../../lib/profile";

export const dynamic = "force-static";

export function GET() {
  return new Response(shortProfile(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
