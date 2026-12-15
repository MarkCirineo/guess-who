"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { GameData } from "@/hooks/use-game-state";
import { COMING_SOON_FEATURES, comingSoonUrl } from "@/lib/arcadekit";

const cardStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "0.25rem",
  width: "100%",
  padding: "0.8rem",
  borderRadius: "0.75rem",
  background: "hsla(35, 80%, 50%, 0.08)",
  border: "1px solid hsla(35, 80%, 50%, 0.2)",
  fontSize: "0.9rem",
  fontFamily: "inherit",
  color: "hsl(35, 80%, 65%)",
  textDecoration: "none",
  textAlign: "center",
  cursor: "pointer",
  transition: "all 0.2s ease",
};

/**
 * Moves both players into a fresh Rule Out room on ArcadeKit: the clicker
 * goes straight there, the opponent gets an invite card in its place.
 * The pitch is new boards plus keeping score: ArcadeKit keeps win
 * streaks and head-to-head records for signed-in players (accounts are
 * optional, and a record against someone needs both signed in), so the
 * wording says "with a free account" and never that a score carries over.
 * `data-umami-event-wording` tells this wording's clicks from the old one.
 */
const REMATCH_WORDING = "keep-score";
function ArcadeKitRematch({ game }: { game: GameData }) {
  const invite = game.arcadekitInvite;
  const opponentHere = game.opponent?.connected !== false;

  if (invite) {
    return (
      <a
        href={invite.url}
        style={{
          ...cardStyle,
          background: "hsla(35, 80%, 50%, 0.16)",
          border: "1px solid hsla(35, 80%, 50%, 0.45)",
        }}
        id="arcadekit-handoff-join"
        data-umami-event="arcadekit-handoff-join"
        data-umami-event-wording={REMATCH_WORDING}
      >
        <span style={{ fontSize: "0.8rem", opacity: 0.85 }}>
          🎨 {invite.fromName} started a rematch with new boards. Keep score with a free account
        </span>
        <span style={{ fontWeight: 700, fontSize: "1rem" }}>
          Join {invite.fromName} on ArcadeKit →
        </span>
      </a>
    );
  }

  const loading = game.arcadekitHandoff === "loading";
  return (
    <button
      type="button"
      onClick={game.goToArcadeKit}
      disabled={loading}
      style={{ ...cardStyle, opacity: loading ? 0.7 : 1 }}
      id="arcadekit-handoff"
      data-umami-event="arcadekit-handoff"
      data-umami-event-wording={REMATCH_WORDING}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "hsla(35, 80%, 50%, 0.15)";
        e.currentTarget.style.borderColor = "hsla(35, 80%, 50%, 0.35)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "hsla(35, 80%, 50%, 0.08)";
        e.currentTarget.style.borderColor = "hsla(35, 80%, 50%, 0.2)";
      }}
    >
      <span style={{ fontWeight: 700 }}>
        {loading ? "Setting up your room…" : "🎨 Rematch on ArcadeKit: new boards & keep score →"}
      </span>
      <span style={{ fontSize: "0.75rem", opacity: 0.8 }}>
        {game.arcadekitHandoff === "failed"
          ? "Couldn't set that up. Tap to try again."
          : opponentHere && game.opponent
            ? `${game.opponent.name} comes with you · win streaks and your record against ${game.opponent.name} with free accounts`
            : "Themed boards · win streaks and records with a free account"}
      </span>
    </button>
  );
}

export default function GameOverScreen({ game }: { game: GameData }) {
  const confettiRef = useRef(false);

  useEffect(() => {
    if (game.iWon && !confettiRef.current) {
      confettiRef.current = true;
      // Dynamic import to avoid SSR issues
      import("canvas-confetti").then((confettiModule) => {
        const confetti = confettiModule.default;
        // Fire confetti
        const duration = 3000;
        const end = Date.now() + duration;

        const frame = () => {
          confetti({
            particleCount: 3,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ["#4b83f0", "#3b82f6", "#eab308"],
          });
          confetti({
            particleCount: 3,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ["#4b83f0", "#3b82f6", "#eab308"],
          });

          if (Date.now() < end) {
            requestAnimationFrame(frame);
          }
        };
        frame();
      });
    }
  }, [game.iWon]);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      <div className="glass animate-slide-in" style={{ padding: "2.5rem", maxWidth: "480px", width: "100%" }}>
        {/* Result Icon */}
        <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>
          {game.iWon === null ? "🎮" : game.iWon ? "🎉" : "😔"}
        </div>

        {/* Title */}
        <h1
          style={{
            fontSize: "2rem",
            fontWeight: 900,
            marginBottom: "0.5rem",
            background: game.iWon
              ? "linear-gradient(135deg, hsl(45, 93%, 58%), hsl(142, 71%, 55%))"
              : "linear-gradient(135deg, hsl(0, 72%, 51%), hsl(0, 72%, 65%))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          {game.iWon === null ? "Game Over" : game.iWon ? "You Win!" : "You Lose!"}
        </h1>

        <p
          style={{
            color: "hsl(230, 10%, 60%)",
            fontSize: "1rem",
            marginBottom: "2rem",
          }}
        >
          {game.wasCorrect
            ? `${game.winnerName || "Someone"} correctly guessed the character!`
            : `${game.loserName || "Someone"} guessed wrong and lost!`}
        </p>

        {/* Character Reveal */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "1.5rem",
            marginBottom: "2rem",
            flexWrap: "wrap",
          }}
        >
          {game.winnerCharacter && (
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: "1rem",
                  background: "linear-gradient(135deg, hsl(230, 18%, 22%), hsl(230, 18%, 28%))",
                  margin: "0 auto 0.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "2rem",
                  fontWeight: 800,
                  color: "hsl(230, 10%, 40%)",
                  overflow: "hidden",
                  border: "2px solid hsl(142, 71%, 45%)",
                }}
              >
                {game.winnerCharacter.avatar ? (
                  <img
                    src={game.winnerCharacter.avatar}
                    alt={game.winnerCharacter.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).parentElement!.textContent = game.winnerCharacter!.name[0];
                    }}
                  />
                ) : (
                  game.winnerCharacter.name[0]
                )}
              </div>
              <p style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                {game.winnerCharacter.name}
              </p>
              <p
                style={{
                  fontSize: "0.7rem",
                  color: "hsl(142, 71%, 45%)",
                }}
              >
                {game.winnerName}&apos;s character
              </p>
            </div>
          )}
          {game.loserCharacter && (
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: "1rem",
                  background: "linear-gradient(135deg, hsl(230, 18%, 22%), hsl(230, 18%, 28%))",
                  margin: "0 auto 0.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "2rem",
                  fontWeight: 800,
                  color: "hsl(230, 10%, 40%)",
                  overflow: "hidden",
                  border: "2px solid hsl(0, 72%, 51%)",
                }}
              >
                {game.loserCharacter.avatar ? (
                  <img
                    src={game.loserCharacter.avatar}
                    alt={game.loserCharacter.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).parentElement!.textContent = game.loserCharacter!.name[0];
                    }}
                  />
                ) : (
                  game.loserCharacter.name[0]
                )}
              </div>
              <p style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                {game.loserCharacter.name}
              </p>
              <p
                style={{
                  fontSize: "0.7rem",
                  color: "hsl(0, 72%, 51%)",
                }}
              >
                {game.loserName}&apos;s character
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <button
            className={`${game.rematchRequested ? "btn-success" : "btn-primary"}`}
            onClick={game.requestRematch}
            disabled={game.rematchRequested}
            style={{ width: "100%", padding: "1rem", fontSize: "1.05rem" }}
            id="rematch-btn"
            data-umami-event="rematch"
          >
            {game.rematchRequested
              ? game.opponentWantsRematch
                ? "Starting rematch..."
                : "✓ Rematch Requested — Waiting..."
              : game.opponentWantsRematch
              ? "🔄 Accept Rematch"
              : "🔄 Play Again"}
          </button>
          <button
            className="btn-secondary"
            onClick={() => (window.location.href = "/")}
            style={{ width: "100%" }}
          >
            Leave Game
          </button>
        </div>

        {/* ArcadeKit CTAs: rematch on new boards (both players) + coming-soon custom boards */}
        <div
          className="animate-fade-in"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
            marginTop: "1rem",
            animationDelay: "0.3s",
            animationFillMode: "both",
          }}
        >
          <ArcadeKitRematch game={game} />
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: "0.25rem 1rem",
              fontSize: "0.75rem",
            }}
          >
            <span style={{ color: "hsl(230, 10%, 45%)" }}>Also coming:</span>
            <a
              href={comingSoonUrl("custom-boards", "game-over")}
              target="_blank"
              rel="noopener"
              style={{ color: "hsl(230, 10%, 60%)", textDecoration: "none" }}
              id="cta-custom-boards-gameover"
              data-umami-event={COMING_SOON_FEATURES["custom-boards"].event}
              data-umami-event-location="game-over"
              data-umami-event-placement="small"
            >
              {COMING_SOON_FEATURES["custom-boards"].emoji}{" "}
              {COMING_SOON_FEATURES["custom-boards"].label} →
            </a>
          </div>
        </div>

        {/* ArcadeKit cross-promo */}
        <div
          className="animate-fade-in"
          style={{
            marginTop: "0.5rem",
            animationDelay: "0.4s",
            animationFillMode: "both",
          }}
        >
          <div className="divider-text">or</div>
          <a
            href="https://arcadekit.games"
            target="_blank"
            rel="noopener"
            className="network-link"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              padding: "0.75rem",
              borderRadius: "0.75rem",
              background: "hsla(230, 20%, 15%, 0.4)",
              border: "1px solid hsla(230, 15%, 30%, 0.3)",
              fontSize: "0.85rem",
              textDecoration: "none",
              transition: "all 0.2s ease",
            }}
            id="arcadekit-gameover-link"
            data-umami-event="arcadekit-click"
            data-umami-event-location="game-over"
          >
            <span>🎮</span>
            <span>
              Try something new on{" "}
              <span style={{ fontWeight: 700 }}>ArcadeKit</span>
            </span>
            <span style={{ fontSize: "0.75rem", opacity: 0.6 }}>→</span>
          </a>
        </div>

        {game.opponentWantsRematch && !game.rematchRequested && (
          <p
            style={{
              marginTop: "0.75rem",
              color: "hsl(45, 93%, 58%)",
              fontSize: "0.85rem",
            }}
          >
            {game.opponent?.name} wants a rematch!
          </p>
        )}
      </div>
    </main>
  );
}
