// STUB from leader L0 — owned by motion teammate. Must keep the PageCurl export & contract.
import { forwardRef, useImperativeHandle } from 'react';
import type { CurlHandle, PageCurlProps } from '../contracts.ts';

export const PageCurl = forwardRef<CurlHandle, PageCurlProps>(function PageCurl({ children }, ref) {
  useImperativeHandle(ref, () => ({
    turn: (_d, onCommit) => onCommit(),
    cancel: () => {},
    resize: () => {},
    isBusy: () => false,
  }));
  return <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;
});
