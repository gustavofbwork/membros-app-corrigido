export function Emblema({ tamanho = 40 }: { tamanho?: number }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <polygon
        points="24,2 43,13 43,35 24,46 5,35 5,13"
        stroke="#B98D3E"
        strokeWidth="1.2"
        fill="none"
      />
      <circle cx="20" cy="21" r="5.5" stroke="#D6B571" strokeWidth="1.4" fill="none" />
      <line x1="24" y1="24.5" x2="33" y2="33" stroke="#D6B571" strokeWidth="1.4" />
      <line x1="29" y1="28" x2="32" y2="25" stroke="#D6B571" strokeWidth="1.4" />
      <line x1="32" y1="31" x2="35" y2="28" stroke="#D6B571" strokeWidth="1.4" />
    </svg>
  );
}
