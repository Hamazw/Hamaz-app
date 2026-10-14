import type { ReactNode } from 'react';

type ShellProps = {
  children: ReactNode;
};

export function Shell({ children }: ShellProps) {
  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 11.5 12 4l9 7.5V18a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2v-6.5Zm2 1.3V17h3v-5h8v5h3v-4.2l-7-5.8-7 5.8Z" />
            </svg>
          </div>
          <span className="brand-name">hamaz_homes</span>
        </div>
      </header>
      {children}
    </div>
  );
}
