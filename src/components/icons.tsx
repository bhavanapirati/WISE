import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M8 12.5h-3" />
      <path d="M19 12.5h-8.5" />
      <path d="m14 17-3-4.5" />
      <path d="M9 12.5 6 8" />
      <path d="M14 8h3" />
    </svg>
  );
}
