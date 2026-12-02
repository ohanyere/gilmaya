export default function Chevron({ direction }: { direction: 'left' | 'right' | 'down' }) {
  const paths = { left: 'm14 6-6 6 6 6', right: 'm10 6 6 6-6 6', down: 'm6 10 6 6 6-6' };

  return <svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[direction]} />
  </svg>;
}
