import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

const PhoneScene = lazy(() => import("./CrosshairPhoneScene"));
const demoSource = "/assets/videos/crossio-pro-demo.mp4";
type Playback = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

class PhoneSceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function CrosshairPhone({ alt, isTr }: { alt: string; isTr: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [playback, setPlayback] = useState<Playback>("idle");
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setMotionAllowed(!media.matches);
      if (media.matches) setReady(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setStarted(true);
      else video.current?.pause();
    });
    observer.observe(element);
    element.addEventListener("webglcontextlost", onError, true);
    return () => {
      observer.disconnect();
      element.removeEventListener("webglcontextlost", onError, true);
    };
  }, [onError]);

  const showScene = motionAllowed && started && !failed;
  const useVideoFallback = hasPlayed && (!showScene || !ready);
  const labels = isTr ? {
    play: "Pro demosunu izle",
    pause: "Videoyu duraklat",
    resume: "Videoyu sürdür",
    replay: "Tekrar izle",
    loading: "Video yükleniyor",
    error: "Videoyu indir",
  } : {
    play: "Watch the Pro demo",
    pause: "Pause video",
    resume: "Resume video",
    replay: "Replay video",
    loading: "Loading video",
    error: "Download video",
  };
  const label = playback === "playing" ? labels.pause
    : playback === "paused" ? labels.resume
    : playback === "ended" ? labels.replay
    : playback === "loading" ? labels.loading
    : labels.play;
  const ControlIcon = playback === "playing" ? Pause : playback === "ended" ? RotateCcw : Play;

  async function togglePlayback() {
    const player = video.current;
    if (!player) return;
    if (!player.paused && !player.ended) {
      player.pause();
      return;
    }

    setPlayback("loading");
    try {
      await player.play();
      stage.current?.scrollIntoView({ block: "nearest" });
    } catch {
      setPlayback(player.error ? "error" : "paused");
    }
  }

  return (
    <div>
      <div
        ref={stage}
        className="relative mx-auto h-[400px] w-full scroll-mt-20 lg:h-[500px]"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const bounds = event.currentTarget.getBoundingClientRect();
          pointer.current = {
            x: 2 * (event.clientX - bounds.left) / bounds.width - 1,
            y: 2 * (event.clientY - bounds.top) / bounds.height - 1,
          };
        }}
        onPointerLeave={() => { pointer.current = { x: 0, y: 0 }; }}
      >
        <img
          src="/assets/images/crossio-s24-render.webp"
          alt={alt}
          width={690}
          height={975}
          className={`h-full w-full object-contain ${(showScene && ready) || useVideoFallback ? "opacity-0" : ""}`}
        />
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 flex items-center justify-center ${useVideoFallback ? "" : "opacity-0"}`}>
          <video
            ref={video}
            src={demoSource}
            width={1080}
            height={2280}
            muted
            playsInline
            preload="none"
            className="h-[92%] w-auto max-w-full rounded-[1.75rem] border-[5px] border-zinc-800 bg-zinc-950 object-cover"
            onPlaying={() => {
              setHasPlayed(true);
              setPlayback("playing");
            }}
            onPause={(event) => {
              if (!event.currentTarget.ended) setPlayback("paused");
            }}
            onEnded={() => setPlayback("ended")}
            onError={() => setPlayback("error")}
          />
        </div>
        {showScene && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <PhoneSceneBoundary onError={onError}>
              <Suspense fallback={null}>
                <PhoneScene pointer={pointer} onReady={onReady} active={visible} video={hasPlayed ? video.current : null} />
              </Suspense>
            </PhoneSceneBoundary>
          </div>
        )}
      </div>
      {playback === "error" ? (
        <Button asChild variant="outline" className="min-h-11 gap-2">
          <a href={demoSource} download>{labels.error}</a>
        </Button>
      ) : (
        <Button type="button" variant="outline" className="min-h-11 gap-2" onClick={togglePlayback} aria-busy={playback === "loading"}>
          <ControlIcon className="h-4 w-4" aria-hidden="true" />
          {label}
        </Button>
      )}
    </div>
  );
}
