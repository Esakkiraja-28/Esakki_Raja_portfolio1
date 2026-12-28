import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const BandCard = lazy(() => import("./BandCard"));
const CARD_LOAD_TIMEOUT_MS = 25_000;

class CardErrorBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// Three's current WebGLRenderer requires WebGL 2. Probe only when Show Card is clicked.
// Release the temporary context immediately; the actual card creates its own.
export function hasWebGL2() {
  try {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) return false;
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function CardArtwork({ visible }: { visible: boolean }) {
  return (
    <div
      data-card-artwork
      aria-hidden={!visible}
      className={`pointer-events-none absolute top-0 right-1/2 translate-x-1/2 flex w-[160px] flex-col items-center sm:w-[190px] md:right-[16%] md:translate-x-0 lg:w-[235px] ${visible ? "" : "invisible"}`}
    >
      {/* Original lanyard branding, displayed while physics loads or as a static fallback. */}
      <div className="relative h-[clamp(84px,21vh,195px)] w-5 overflow-hidden rounded-b-sm border-x border-white/25 bg-[#111] shadow-lg sm:w-6">
        <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold tracking-wider text-white [writing-mode:vertical-rl]">ESAKKI RAJA · FULL STACK</span>
      </div>
      <div className="z-10 -mt-px h-7 w-6 rounded-b-md border border-zinc-500/60 bg-gradient-to-r from-zinc-500 via-zinc-100 to-zinc-600 shadow-md" />
      <div className="-mt-1 w-full rounded-xl border border-zinc-300/90 bg-white p-1 shadow-[0_24px_55px_rgba(0,0,0,0.55)]">
        <img src="/assets/id-card-fallback.jpg" alt="Esakki Raja ID card" fetchPriority="high" width={512} height={720} className="block h-auto w-full rounded-lg" />
      </div>
    </div>
  );
}

export default function HangingCard() {
  const [attempt3D, setAttempt3D] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onFailure = useCallback(() => {
    clearTimeout(timeout.current);
    setFailed(true);
    setReady(false);
  }, []);
  const onReady = useCallback(() => {
    clearTimeout(timeout.current);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!hasWebGL2()) {
      onFailure();
      return;
    }
    setAttempt3D(true);
    timeout.current = setTimeout(onFailure, CARD_LOAD_TIMEOUT_MS);
    return () => clearTimeout(timeout.current);
  }, [onFailure]);

  return (
    <div className="pointer-events-none absolute inset-0" data-hanging-card-state={failed ? "fallback" : ready ? "3d" : "loading"}>
      <CardArtwork visible={!ready || failed} />
      {attempt3D && !failed && (
        <div className="pointer-events-none absolute inset-0" style={{ visibility: ready ? "visible" : "hidden" }}>
          <CardErrorBoundary onFailure={onFailure}>
            <Suspense fallback={null}>
              <BandCard onReady={onReady} onFailure={onFailure} />
            </Suspense>
          </CardErrorBoundary>
        </div>
      )}
    </div>
  );
}
