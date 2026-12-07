import { Link } from 'react-router-dom';

export default function Logo({ onClick, compact = false }) {
  return <Link className="brand" to="/" onClick={onClick} aria-label="RideBuddy home">
    <svg className="brand-mark" viewBox="0 0 44 44" aria-hidden="true">
      <defs><linearGradient id="bikepool-gradient" x1="4" y1="4" x2="39" y2="40" gradientUnits="userSpaceOnUse"><stop stopColor="#21b57a" /><stop offset="1" stopColor="#0a6551" /></linearGradient></defs>
      <path d="M12 28.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm20 0a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" fill="none" stroke="url(#bikepool-gradient)" strokeWidth="3.4" />
      <path d="m12 22 8-10 5 10h-13m8-10h7m-7 0 4 10h8m-12 0 5 6" fill="none" stroke="url(#bikepool-gradient)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.4" />
      <circle cx="20" cy="9" r="2.6" fill="#f59b5e" />
    </svg>
    {!compact && <span className="brand-name">Ride<span>Buddy</span></span>}
  </Link>;
}
