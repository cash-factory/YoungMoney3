import { useEffect, useRef, useState } from 'react';

/**
 * Staging adoption of the preserved Living Desk homepage snapshot. Keep its isolated
 * stylesheet and event model away from the authenticated trading application.
 * The document is same-origin and its sign-in bridge is origin + source checked.
 * TODO: Port the standalone study into native React before any production launch.
 */
export function LivingDeskLandingPage({ onEnter }: { onEnter: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin ||
          event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === 'ymfx:landing:enter') onEnter();
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [onEnter]);

  if (failed) {
    return (
      <main className="min-h-screen bg-primary flex flex-col items-center justify-center gap-5 p-6 text-center">
        <h1 className="text-3xl font-semibold">YoungMoney FX</h1>
        <p className="text-secondary max-w-md">The homepage preview could not load. Your trading workspace is still available.</p>
        <button type="button" className="btn-primary px-6 py-3" onClick={onEnter}>Sign in or open your workspace</button>
      </main>
    );
  }

  return (
    <iframe
      ref={frame}
      src="/home-living/live.html?concept=06&v=06-20-orbit-frost"
      title="YoungMoney FX — Trading journal homepage"
      className="fixed inset-0 block h-full w-full border-0"
      loading="eager"
      onError={() => setFailed(true)}
    />
  );
}
