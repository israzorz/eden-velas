import { useId } from 'react'
import type { IlustracionVela as VarianteIlustracionVela } from '../../tipos'
import { combinarClases } from '../../utilidades/varios'

interface PropiedadesIlustracionVela {
  ilustracion: VarianteIlustracionVela
  color: string
  className?: string
  etiqueta?: string
}

interface IdentificadoresSvg {
  fondo: string
  llama: string
  brillo: string
}

function Destellos({ color }: { color: string }) {
  return (
    <g stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.55">
      <path d="M75 84v9M70.5 88.5h9" />
      <path d="M247 120v7M243.5 123.5h7" />
      <path d="M236 70v5M233.5 72.5h5" />
      <path d="M91 132v5M88.5 134.5h5" />
    </g>
  )
}

function RamoBotanico({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth="1.4" fill="none" opacity="0.7">
      <path d="M0 62C8 42 6 20 0 0" />
      <path d="M4 44c10-2 14-8 15-16-9 0-13 6-15 16Z" fill={color} fillOpacity="0.18" />
      <path d="M5 30c-9-1-14-7-16-15 9 0 14 5 16 15Z" fill={color} fillOpacity="0.18" />
      <path d="M2 16c9-1 13-6 14-13-8 0-12 5-14 13Z" fill={color} fillOpacity="0.18" />
    </g>
  )
}

function Llama({ x, y, escala, identificadores }: { x: number; y: number; escala: number; identificadores: IdentificadoresSvg }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <circle cx="0" cy="-2" r="30" fill={`url(#${identificadores.brillo})`} opacity="0.9" />
      <path
        d="M0-32C-10-19-13-9-6-1c2 3 5 5 8 5 8 0 12-7 12-13 0-9-6-17-14-23Z"
        fill={`url(#${identificadores.llama})`}
      />
      <path
        d="M0-20c-4 6-5 11-1 15 1 2 3 2 4 1 3-2 3-7 1-10-1-2-2-4-4-6Z"
        fill="#fff6dc"
        opacity="0.9"
      />
      <path d="M0 4v9" stroke="#5c432e" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  )
}

function Frasco({ color, identificadores }: { color: string; identificadores: IdentificadoresSvg }) {
  return (
    <g>
      <ellipse cx="160" cy="278" rx="88" ry="13" fill="#4a3728" opacity="0.12" />
      <Llama x={160} y={116} escala={1} identificadores={identificadores} />
      <path
        d="M101 145v99c0 13 8 21 21 21h76c13 0 21-8 21-21v-99Z"
        fill="#fffaf1"
        fillOpacity="0.9"
        stroke="#4a3728"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      <path
        d="M107 192h106v50c0 9-5 15-14 15h-78c-9 0-14-6-14-15Z"
        fill={color}
        fillOpacity="0.5"
      />
      <ellipse cx="160" cy="192" rx="53" ry="8" fill={color} fillOpacity="0.62" />
      <ellipse
        cx="160"
        cy="145"
        rx="59"
        ry="12"
        fill="#fffdf8"
        stroke="#4a3728"
        strokeOpacity="0.16"
        strokeWidth="1.4"
      />
      <ellipse cx="160" cy="145" rx="49" ry="8" fill={color} fillOpacity="0.28" />
      <rect x="127" y="203" width="66" height="42" rx="6" fill="#fffdf8" fillOpacity="0.94" />
      <path d="M140 216h40M140 224h32M140 232h36" stroke="#4a3728" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M160 201v-9" stroke="#4a3728" strokeOpacity="0.2" strokeWidth="1.4" />
      <path d="M112 157v62" stroke="#fff" strokeOpacity="0.65" strokeWidth="2.5" strokeLinecap="round" />
      <RamoBotanico x={78} y={208} color="#8f7c62" />
      <RamoBotanico x={242} y={212} color="#8f7c62" />
    </g>
  )
}

function Individual({ color, identificadores }: { color: string; identificadores: IdentificadoresSvg }) {
  return (
    <g>
      <ellipse cx="160" cy="277" rx="78" ry="12" fill="#4a3728" opacity="0.12" />
      <ellipse
        cx="160"
        cy="271"
        rx="70"
        ry="10"
        fill="#f1e5d3"
        stroke="#4a3728"
        strokeOpacity="0.14"
        strokeWidth="1.3"
      />
      <Llama x={160} y={135} escala={1} identificadores={identificadores} />
      <rect x="117" y="148" width="86" height="120" rx="11" fill="#fff8ea" />
      <rect x="117" y="148" width="86" height="120" rx="11" fill={color} fillOpacity="0.55" />
      <ellipse cx="160" cy="149" rx="43" ry="10" fill={color} fillOpacity="0.78" />
      <ellipse cx="160" cy="149" rx="34" ry="6.5" fill="#fff8ea" fillOpacity="0.55" />
      <path
        d="M118 170c0 8 7 9 7 17 0 5-3 8-7 8v-25ZM202 186c0 9-6 10-6 18 0 4 2 6 6 6v-24Z"
        fill={color}
        fillOpacity="0.7"
      />
      <rect x="125" y="203" width="70" height="34" rx="4" fill="#fffdf8" fillOpacity="0.9" />
      <path d="M138 216h44M138 223h34M138 230h38" stroke="#4a3728" strokeOpacity="0.34" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M123 158v96" stroke="#fff" strokeOpacity="0.4" strokeWidth="2.4" strokeLinecap="round" />
      <RamoBotanico x={238} y={220} color="#8f7c62" />
    </g>
  )
}

function Trio({ color, identificadores }: { color: string; identificadores: IdentificadoresSvg }) {
  return (
    <g>
      <ellipse cx="160" cy="277" rx="103" ry="14" fill="#4a3728" opacity="0.12" />
      <ellipse
        cx="160"
        cy="270"
        rx="96"
        ry="12"
        fill="#f1e5d3"
        stroke="#4a3728"
        strokeOpacity="0.14"
        strokeWidth="1.3"
      />
      <Llama x={112} y={178} escala={0.72} identificadores={identificadores} />
      <rect x="89" y="188" width="46" height="80" rx="8" fill="#fff8ea" />
      <rect x="89" y="188" width="46" height="80" rx="8" fill={color} fillOpacity="0.48" />
      <ellipse cx="112" cy="189" rx="23" ry="6" fill={color} fillOpacity="0.72" />
      <rect x="97" y="220" width="30" height="22" rx="3" fill="#fffdf8" fillOpacity="0.82" />

      <Llama x={165} y={132} escala={0.95} identificadores={identificadores} />
      <rect x="138" y="146" width="54" height="122" rx="9" fill="#fff8ea" />
      <rect x="138" y="146" width="54" height="122" rx="9" fill={color} fillOpacity="0.66" />
      <ellipse cx="165" cy="147" rx="27" ry="7" fill={color} fillOpacity="0.8" />
      <ellipse cx="165" cy="147" rx="21" ry="4.6" fill="#fff8ea" fillOpacity="0.5" />
      <rect x="146" y="198" width="38" height="28" rx="3" fill="#fffdf8" fillOpacity="0.88" />
      <path d="M154 208h22M154 215h17" stroke="#4a3728" strokeOpacity="0.32" strokeWidth="1.2" strokeLinecap="round" />

      <Llama x={211} y={193} escala={0.66} identificadores={identificadores} />
      <rect x="191" y="202" width="40" height="66" rx="7" fill="#fff8ea" />
      <rect x="191" y="202" width="40" height="66" rx="7" fill={color} fillOpacity="0.38" />
      <ellipse cx="211" cy="203" rx="20" ry="5.4" fill={color} fillOpacity="0.65" />
      <rect x="199" y="229" width="24" height="18" rx="3" fill="#fffdf8" fillOpacity="0.8" />
      <RamoBotanico x={68} y={214} color="#8f7c62" />
      <RamoBotanico x={252} y={224} color="#8f7c62" />
    </g>
  )
}

export function IlustracionVela({
  ilustracion,
  color,
  className,
  etiqueta,
}: PropiedadesIlustracionVela) {
  const idBruto = useId()
  const identificadorUnico = idBruto.replace(/[^a-zA-Z0-9]/g, '')
  const identificadores: IdentificadoresSvg = {
    fondo: `bg-${identificadorUnico}`,
    llama: `flame-${identificadorUnico}`,
    brillo: `glow-${identificadorUnico}`,
  }

  return (
    <svg
      viewBox="0 0 320 320"
      className={combinarClases('candle-illustration', className)}
      role={etiqueta ? 'img' : 'presentation'}
      aria-label={etiqueta}
      aria-hidden={etiqueta ? undefined : true}
      focusable="false"
    >
      <defs>
        <radialGradient id={identificadores.fondo} cx="50%" cy="48%" r="58%">
          <stop offset="0%" stopColor={color} stopOpacity="0.55" />
          <stop offset="58%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={identificadores.brillo} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd79a" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#ffd79a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={identificadores.llama} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#e39a54" />
          <stop offset="55%" stopColor="#f4be70" />
          <stop offset="100%" stopColor="#fff3cf" />
        </linearGradient>
      </defs>
      <circle cx="160" cy="166" r="132" fill={`url(#${identificadores.fondo})`} />
      <Destellos color={color} />
      {ilustracion === 'jar' ? <Frasco color={color} identificadores={identificadores} /> : null}
      {ilustracion === 'single' ? <Individual color={color} identificadores={identificadores} /> : null}
      {ilustracion === 'trio' ? <Trio color={color} identificadores={identificadores} /> : null}
    </svg>
  )
}
