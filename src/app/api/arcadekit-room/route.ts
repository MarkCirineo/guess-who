// POST /api/arcadekit-room — { name } → { url }
//
// "Create it on ArcadeKit" on the home page: asks ArcadeKit for a fresh
// Rule Out room (server to server, like the after-game handoff in
// server.mjs) and returns the link that drops the host into it. The name
// rides in the #fragment, so ArcadeKit joins them without a name form and
// it never reaches a server log; from=home tells ArcadeKit this is a new
// room, not a rematch with an opponent on the way.

const ARCADEKIT_URL = (process.env.ARCADEKIT_URL || "https://arcadekit.games").replace(/\/+$/, "");
const MAX_NAME = 20;

export async function POST(request: Request) {
  let name = "";
  try {
    const body: unknown = await request.json();
    if (body && typeof body === "object" && "name" in body && typeof body.name === "string") {
      name = body.name.trim().slice(0, MAX_NAME);
    }
  } catch {
    // No body: ArcadeKit asks for a name itself
  }

  try {
    const res = await fetch(`${ARCADEKIT_URL}/api/rooms/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId: "rule-out" }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`ArcadeKit answered ${res.status}`);
    const data: { roomCode?: unknown } = await res.json();
    const roomCode = data.roomCode;
    if (typeof roomCode !== "string" || !/^[A-Z0-9]{4}$/i.test(roomCode)) {
      throw new Error("ArcadeKit sent no room code");
    }

    const query = new URLSearchParams({
      utm_source: "playguesswho",
      utm_medium: "cta",
      utm_content: "home-host",
    });
    const fragment = new URLSearchParams({ handoff: "1", from: "home" });
    if (name) fragment.set("name", name);
    const url = `${ARCADEKIT_URL}/room/${roomCode.toUpperCase()}?${query}#${fragment}`;
    return Response.json({ url }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[arcadekit-room]", error);
    return Response.json(
      { error: "Couldn't reach ArcadeKit. Try again, or create the game here." },
      { status: 502 },
    );
  }
}
