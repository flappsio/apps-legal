import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const PhoneScene = lazy(() => import("./CrosshairPhoneScene"));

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

export function CrosshairPhone({ alt }: { alt: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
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
    });
    observer.observe(element);
    element.addEventListener("webglcontextlost", onError, true);
    return () => {
      observer.disconnect();
      element.removeEventListener("webglcontextlost", onError, true);
    };
  }, [onError]);

  const showScene = motionAllowed && started && !failed;

  return (
    <div
      ref={stage}
      className="relative mx-auto h-[400px] w-full lg:h-[500px]"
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
        className={`h-full w-full object-contain ${showScene && ready ? "opacity-0" : ""}`}
      />
      {showScene && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <PhoneSceneBoundary onError={onError}>
            <Suspense fallback={null}>
              <PhoneScene pointer={pointer} onReady={onReady} active={visible} />
            </Suspense>
          </PhoneSceneBoundary>
        </div>
      )}
    </div>
  );
}
