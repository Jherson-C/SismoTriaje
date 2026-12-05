// Logo de SismoTriaje: casa + trazo sísmico. Mismo dibujo que public/favicon.svg y los íconos PNG.
export default function LogoSismo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <rect width="512" height="512" rx="112" fill="#fff" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M240 384H160V236H140L256 128L318 186V110H348V214" stroke="#1f3a68" strokeWidth="22" />
        <path d="M348 214L372 236H352V384H272" stroke="#4fb795" strokeWidth="22" />
        <path d="M96 300H176L194 262L212 322L226 300L250 158L276 372L296 272L310 300H416" stroke="#fff" strokeWidth="42" />
        <path d="M96 300H176L194 262L212 322L226 300" stroke="#4a8bc4" strokeWidth="20" />
        <path d="M226 300L250 158L276 372L296 272L310 300" stroke="#f2832b" strokeWidth="20" />
        <path d="M310 300H416" stroke="#4fb795" strokeWidth="20" />
      </g>
    </svg>
  )
}
