// Soft paper page turn from the bottom-right corner (D05/D17): custom CSS clip-path curl.
// The live page is never transformed or clipped; turning uses an inert snapshot overlay.
import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import type { CurlHandle, PageCurlProps } from '../contracts.ts';
import { CurlController } from './curlController.ts';
import './pageCurl.css';

function focusPage(live: HTMLElement) {
  const target = live.querySelector<HTMLElement>('[data-curl-focus]') ?? live;
  target.focus({ preventScroll: true });
}

export const PageCurl = forwardRef<CurlHandle, PageCurlProps>(function PageCurl(
  { pageKey, getForwardCommit, getBackwardCommit, children },
  ref,
) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const coverSlot = useRef<HTMLDivElement>(null);
  const reveal = useRef<HTMLDivElement>(null);
  const revealSlot = useRef<HTMLDivElement>(null);
  const uFrame = useRef<HTMLDivElement>(null);
  const uShade = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const fFrame = useRef<HTMLDivElement>(null);
  const fShade = useRef<HTMLDivElement>(null);

  const ctrl = useRef<CurlController | null>(null);
  const pendingFocus = useRef(false);
  const commits = useRef({ getForwardCommit, getBackwardCommit });

  const fwdAvailable = getForwardCommit() !== null;
  const bwdAvailable = getBackwardCommit() !== null;

  useLayoutEffect(() => {
    commits.current = { getForwardCommit, getBackwardCommit };
  });

  useLayoutEffect(() => {
    const c = new CurlController(
      {
        root: root.current!,
        live: live.current!,
        cover: cover.current!,
        coverSlot: coverSlot.current!,
        reveal: reveal.current!,
        revealSlot: revealSlot.current!,
        uFrame: uFrame.current!,
        uShade: uShade.current!,
        flap: flap.current!,
        fFrame: fFrame.current!,
        fShade: fShade.current!,
      },
      {
        getForwardCommit: () => commits.current.getForwardCommit(),
        getBackwardCommit: () => commits.current.getBackwardCommit(),
        beforeCommit: () => {
          pendingFocus.current = true;
        },
      },
    );
    ctrl.current = c;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => c.resize()) : null;
    ro?.observe(root.current!);
    return () => {
      ro?.disconnect();
      c.destroy();
      if (ctrl.current === c) ctrl.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    ctrl.current?.setForwardAvailable(fwdAvailable);
  }, [fwdAvailable]);

  // Move focus into the new page after a committed turn.
  useLayoutEffect(() => {
    if (!pendingFocus.current || !live.current) return;
    pendingFocus.current = false;
    focusPage(live.current);
  }, [pageKey]);

  useImperativeHandle(
    ref,
    () => ({
      turn: (direction, onCommit) => {
        if (ctrl.current) ctrl.current.turn(direction, onCommit);
        else onCommit();
      },
      cancel: () => ctrl.current?.cancel(),
      resize: () => ctrl.current?.resize(),
      isBusy: () => ctrl.current?.isBusy() ?? false,
    }),
    [],
  );

  const zoneHandlers = (zone: 'fwd' | 'bwd') => ({
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => ctrl.current?.pointerDown(e.nativeEvent, zone, e.currentTarget),
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => ctrl.current?.pointerMove(e.nativeEvent),
    onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => ctrl.current?.pointerUp(e.nativeEvent, false),
    onPointerCancel: (e: ReactPointerEvent<HTMLDivElement>) => ctrl.current?.pointerUp(e.nativeEvent, true),
    onLostPointerCapture: (e: ReactPointerEvent<HTMLDivElement>) => ctrl.current?.pointerUp(e.nativeEvent, false),
  });

  return (
    <div ref={root} className="fd-curl" data-page={pageKey}>
      <div ref={live} className="fd-curl__live" tabIndex={-1}>
        {children}
      </div>

      <div ref={cover} className="fd-curl__layer fd-curl__layer--cover" aria-hidden="true">
        <div className="fd-curl__paper" />
        <div ref={coverSlot} className="fd-curl__slot" />
      </div>

      <div ref={reveal} className="fd-curl__layer fd-curl__layer--reveal" aria-hidden="true">
        <div className="fd-curl__paper" />
        <div ref={revealSlot} className="fd-curl__slot" />
        <div ref={uFrame} className="fd-curl__frame">
          <div ref={uShade} className="fd-curl__ushade" />
        </div>
      </div>

      <div className="fd-curl__flapwrap" aria-hidden="true">
        <div ref={flap} className="fd-curl__flap">
          <div ref={fFrame} className="fd-curl__frame">
            <div ref={fShade} className="fd-curl__fshade" />
          </div>
        </div>
      </div>

      <div className="fd-curl__blocker" aria-hidden="true" />

      {bwdAvailable && <div className="fd-curl__zone fd-curl__zone--bwd" aria-hidden="true" {...zoneHandlers('bwd')} />}
      <div
        className="fd-curl__zone fd-curl__zone--fwd"
        aria-hidden="true"
        {...zoneHandlers('fwd')}
        onPointerEnter={(e) => ctrl.current?.pointerEnter(e.nativeEvent)}
        onPointerLeave={(e) => ctrl.current?.pointerLeave(e.nativeEvent)}
      />
    </div>
  );
});
