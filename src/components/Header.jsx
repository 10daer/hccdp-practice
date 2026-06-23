function Header() {
  return (
    <header className="app-header">
      <div className="logo">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r="20"
            fill="none"
            stroke="var(--color-theme)"
            strokeWidth="5"
          />
          <path
            d="M22 33l7 7 14-15"
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h1>HCCDP&nbsp;Practice</h1>
    </header>
  );
}

export default Header;
