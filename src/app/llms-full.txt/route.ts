import { fullProfile } from "../../lib/profile";

export const dynamic = "force-static";

export function GET() {
  return new Response(fullProfile(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
