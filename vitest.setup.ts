import '@testing-library/jest-dom';
import { vi } from 'vitest';
import React from 'react';

vi.mock('next/image', () => ({
  default: ({ src, alt, fill, className, unoptimized, ...rest }: {
    src: string; alt: string; fill?: boolean; className?: string; unoptimized?: boolean;
    width?: number; height?: number; quality?: number; priority?: boolean; style?: React.CSSProperties;
  }) => {
    const props: Record<string, unknown> = { src, alt };
    if (className) props.className = className;
    if (rest.width) props.width = rest.width;
    if (rest.height) props.height = rest.height;
    if (rest.style) props.style = rest.style;
    return React.createElement('img', props);
  },
}));

vi.mock('next/link', () => ({
  default: ({ href, children, className, 'aria-label': ariaLabel, ...rest }: {
    href: string; children: React.ReactNode; className?: string; 'aria-label'?: string;
    role?: string;
  }) => {
    const props: Record<string, unknown> = { href };
    if (className) props.className = className;
    if (ariaLabel) props['aria-label'] = ariaLabel;
    if (rest.role) props.role = rest.role;
    return React.createElement('a', props, children);
  },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => ({ get: vi.fn(() => null), toString: vi.fn(() => '') }),
  usePathname: () => '/',
}));
