"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { HOST_ON_ARCADEKIT_EVENT, PACKS_EVENT, packsUrl } from "@/lib/arcadekit";

/** Interactive create/join card on the homepage. */
export default function HomeActions() {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isHostingOnArcadeKit, setIsHostingOnArcadeKit] = useState(false);

  const handleCreate = useCallback(() => {
    if (!playerName.trim()) {
      setError("Enter your name");
      return;
    }
    setIsCreating(true);
    setError("");
    sessionStorage.setItem("gw-player-name", playerName.trim());
    router.push("/room/new");
  }, [playerName, router]);

  // Same game with themed boards: a fresh Rule Out room on ArcadeKit,
  // joined straight away under the name typed here
  const handleCreateOnArcadeKit = async () => {
    if (!playerName.trim()) {
      setError("Enter your name");
      return;
    }
    setIsHostingOnArcadeKit(true);
    setError("");
    try {
      const res = await fetch("/api/arcadekit-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: playerName.trim() }),
      });
      const data: { url?: string; error?: string } = await res.json();
      if (!data.url) throw new Error(data.error ?? "Couldn't reach ArcadeKit.");
      window.location.assign(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't reach ArcadeKit.");
      setIsHostingOnArcadeKit(false);
    }
  };

  const handleJoin = () => {
    if (!playerName.trim()) {
      setError("Enter your name");
      return;
    }
    if (!roomCode.trim()) {
      setError("Enter a room code");
      return;
    }
    sessionStorage.setItem("gw-player-name", playerName.trim());
    router.push(`/room/${roomCode.toUpperCase().trim()}`);
  };

  return (
    <div
      className="glass animate-slide-in"
      style={{
        padding: "2rem",
        maxWidth: "420px",
        width: "100%",
        animationDelay: "0.1s",
      }}
    >
      {!showCreate && !showJoin ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <button
            className="btn-primary"
            onClick={() => setShowCreate(true)}
            style={{ width: "100%", padding: "1rem", fontSize: "1.1rem" }}
            id="create-game-btn"
          >
            🎲 Create Game
          </button>
          <button
            className="btn-secondary"
            onClick={() => setShowJoin(true)}
            style={{ width: "100%", padding: "1rem", fontSize: "1.1rem" }}
            id="join-game-btn"
          >
            🔗 Join Game
          </button>
          <button
            className="btn-secondary"
            onClick={() => router.push("/local")}
            style={{
              width: "100%",
              padding: "0.75rem",
              fontSize: "0.9rem",
              opacity: 0.7,
            }}
            id="local-play-btn"
          >
            📱 Local Pass & Play
          </button>
          <a
            href={packsUrl("home")}
            target="_blank"
            rel="noopener"
            style={{
              textAlign: "center",
              fontSize: "0.8rem",
              color: "hsl(35, 80%, 65%)",
              textDecoration: "none",
            }}
            id="play-packs-home"
            data-umami-event={PACKS_EVENT}
            data-umami-event-location="home"
          >
            🎨 New:{" "}
            <span style={{ fontWeight: 600 }}>themed boards on ArcadeKit</span> →
          </a>
        </div>
      ) : showCreate ? (
        <div
          className="animate-fade-in"
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700 }}>Create a Game</h2>
          <input
            className="input"
            placeholder="Your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            maxLength={20}
            autoFocus
            id="create-name-input"
          />
          {error && (
            <p style={{ color: "hsl(0, 72%, 51%)", fontSize: "0.875rem" }}>
              {error}
            </p>
          )}
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button
              className="btn-secondary"
              onClick={() => {
                setShowCreate(false);
                setError("");
              }}
              style={{ flex: 1 }}
            >
              Back
            </button>
            <button
              className="btn-primary"
              onClick={handleCreate}
              disabled={isCreating}
              style={{ flex: 2, position: "relative", opacity: isCreating ? 0.7 : 1 }}
              id="create-room-submit"
            >
              {isCreating ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                  <span
                    style={{
                      width: "1rem",
                      height: "1rem",
                      border: "2px solid rgba(255,255,255,0.3)",
                      borderTopColor: "white",
                      borderRadius: "50%",
                      display: "inline-block",
                      animation: "spin 0.6s linear infinite",
                    }}
                  />
                  Creating…
                </span>
              ) : (
                "Create Room"
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={handleCreateOnArcadeKit}
            disabled={isHostingOnArcadeKit || isCreating}
            style={{
              background: "hsla(35, 80%, 50%, 0.08)",
              border: "1px solid hsla(35, 80%, 50%, 0.25)",
              borderRadius: "0.75rem",
              padding: "0.75rem",
              color: "hsl(35, 80%, 65%)",
              fontSize: "0.9rem",
              fontFamily: "inherit",
              cursor: "pointer",
              opacity: isHostingOnArcadeKit ? 0.7 : 1,
            }}
            id="create-on-arcadekit"
            data-umami-event={HOST_ON_ARCADEKIT_EVENT}
            data-umami-event-wording="keep-score"
          >
            {isHostingOnArcadeKit ? (
              "Setting up your room on ArcadeKit…"
            ) : (
              <>
                🎨 Or create it on{" "}
                <span style={{ fontWeight: 700 }}>ArcadeKit, with themed boards & win streaks</span> →
              </>
            )}
          </button>
        </div>
      ) : (
        <div
          className="animate-fade-in"
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700 }}>Join a Game</h2>
          <input
            className="input"
            placeholder="Your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={20}
            autoFocus
            id="join-name-input"
          />
          <input
            className="input"
            placeholder="Room code (e.g. ABC123)"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            maxLength={6}
            style={{ textTransform: "uppercase", letterSpacing: "0.15em", textAlign: "center" }}
            id="join-code-input"
          />
          {error && (
            <p style={{ color: "hsl(0, 72%, 51%)", fontSize: "0.875rem" }}>
              {error}
            </p>
          )}
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button
              className="btn-secondary"
              onClick={() => {
                setShowJoin(false);
                setError("");
              }}
              style={{ flex: 1 }}
            >
              Back
            </button>
            <button
              className="btn-primary"
              onClick={handleJoin}
              style={{ flex: 2 }}
              id="join-room-submit"
            >
              Join Room
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
