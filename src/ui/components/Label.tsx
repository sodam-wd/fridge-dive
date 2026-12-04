import { Fragment } from 'react';

/** Ingredient label with a line-break opportunity after "/" (e.g. 밀가루/부침가루) — never truncated. */
export function Label({ text }: { text: string }) {
  const parts = text.split('/');
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < parts.length - 1 ? (
            <>
              /<wbr />
            </>
          ) : null}
        </Fragment>
      ))}
    </>
  );
}
