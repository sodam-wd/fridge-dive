/**
 * Static, inert visual copy of the live page used while the old page curls away
 * (forward) or while the previous page uncurls over it (backward).
 */
export function makeSnapshot(live: HTMLElement): HTMLElement {
  const snap = document.createElement('div');
  snap.className = 'fd-curl__snap';
  snap.setAttribute('data-curl-snapshot', '');
  snap.setAttribute('aria-hidden', 'true');
  snap.inert = true;

  for (const child of Array.from(live.childNodes)) snap.appendChild(child.cloneNode(true));

  // Form state lives in properties, not attributes: copy it so the copy looks identical.
  const src = live.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select');
  const dst = snap.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select');
  src.forEach((s, i) => {
    const d = dst[i];
    if (!d) return;
    if (s instanceof HTMLInputElement && d instanceof HTMLInputElement) {
      if (s.type === 'checkbox' || s.type === 'radio') d.checked = s.checked;
      else d.setAttribute('value', s.value);
    } else if (s instanceof HTMLTextAreaElement && d instanceof HTMLTextAreaElement) {
      d.textContent = s.value;
    } else if (s instanceof HTMLSelectElement && d instanceof HTMLSelectElement) {
      d.selectedIndex = s.selectedIndex;
    }
  });

  // No duplicate ids / focus targets / live regions in the copy.
  snap.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  snap.querySelectorAll('[autofocus]').forEach((el) => el.removeAttribute('autofocus'));
  snap.querySelectorAll('[aria-live]').forEach((el) => el.removeAttribute('aria-live'));
  snap.querySelectorAll('[tabindex]').forEach((el) => el.setAttribute('tabindex', '-1'));
  return snap;
}
