// src/pages/acplan/components/common.tsx
export function Info({ text }: { text: string }) {
  return (
    <span className="info" title={text} aria-label={text}>
      ⓘ
    </span>
  );
}

export function Th({ label, tooltip }: { label: string; tooltip: string }) {
  return (
    <th>
      <span className="th-wrap">
        <span>{label}</span>
        <Info text={tooltip} />
      </span>
    </th>
  );
}
