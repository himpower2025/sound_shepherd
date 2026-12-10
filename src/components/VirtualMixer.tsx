import React, { useState, useRef, useEffect, useCallback, useId } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  HelpCircle,
  Play,
  Square,
  Volume2,
  Mic,
  MicOff,
  Upload,
  RotateCcw,
  X,
  Sliders,
  AlertCircle,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Layers,
  Lock,
  Unlock,
  Minus,
  Plus,
} from 'lucide-react';
import { Logo } from './Logo';

// ─────────────────────────────────────────────
// Types & Track Catalog
// ─────────────────────────────────────────────
interface ChannelData {
  id: number;
  name: string;
  role: string;
  accent: string;
  accentSoft: string;
  stemId: string;
  customUrl?: string;
  customName?: string;
  trim: number; // 0-100 (50 = 0 dB)
  reverb: number; // 0-100
  pan: number; // -100 to 100
  muted: boolean;
  solo: boolean;
  fader: number; // 0-100 (75 = 0 dB)
  eq: {
    high: number; // 0-100 (50 = 0 dB)
    midFreq: number; // 0-100 (250 Hz - 5 kHz)
    midGain: number; // 0-100 (50 = 0 dB)
    low: number; // 0-100 (50 = 0 dB)
  };
  comp: {
    attack: number; // 0-100
    release: number; // 0-100
    threshold: number; // 0-100
  };
}

interface StemOption {
  id: string;
  label: string;
  fileName: string;
  group: string;
  defaultChannel: number;
  url: string;
}

const STEM_CATALOG: StemOption[] = [
  { id: 'drum-kick', label: 'Drum Kick', fileName: 'drum-kick.mp3', group: 'Drums', defaultChannel: 0, url: '/tracks/drum-kick.mp3' },
  { id: 'drum-snare', label: 'Drum Snare', fileName: 'drum-snare.mp3', group: 'Drums', defaultChannel: 0, url: '/tracks/drum-snare.mp3' },
  { id: 'drum-hihath', label: 'Hi-Hat', fileName: 'drum-hihath.mp3', group: 'Drums', defaultChannel: 0, url: '/tracks/drum-hihath.mp3' },
  { id: 'drum-toms', label: 'Drum Toms', fileName: 'drum-toms.mp3', group: 'Drums', defaultChannel: 0, url: '/tracks/drum-toms.mp3' },
  { id: 'guitar', label: 'Acoustic Guitar', fileName: 'guitar.mp3', group: 'Guitars', defaultChannel: 1, url: '/tracks/guitar.mp3' },
  { id: 'electric-guitar', label: 'Electric Guitar', fileName: 'electric-guitar.mp3', group: 'Guitars', defaultChannel: 1, url: '/tracks/electric-guitar.mp3' },
  { id: 'main-vocal', label: 'Main Vocal', fileName: 'main-vocal.mp3', group: 'Vocals', defaultChannel: 2, url: '/tracks/main-vocal.mp3' },
  { id: 'vocal', label: 'Harmony Vocal', fileName: 'vocal.mp3', group: 'Vocals', defaultChannel: 2, url: '/tracks/vocal.mp3' },
  { id: 'keyboard-1l', label: 'Keyboard 1L', fileName: 'keyboard-1l.mp3', group: 'Keys & Bass', defaultChannel: 3, url: '/tracks/keyboard-1l.mp3' },
  { id: 'keyboard-2l', label: 'Keyboard 2L', fileName: 'keyboard-2l.mp3', group: 'Keys & Bass', defaultChannel: 3, url: '/tracks/keyboard-2l.mp3' },
  { id: 'keyboard-2r', label: 'Keyboard 2R', fileName: 'keyboard-2r.mp3', group: 'Keys & Bass', defaultChannel: 3, url: '/tracks/keyboard-2r.mp3' },
  { id: 'bass', label: 'Bass Guitar', fileName: 'bass.mp3', group: 'Keys & Bass', defaultChannel: 3, url: '/tracks/bass.mp3' },
];

interface MixPreset {
  id: string;
  name: string;
  desc: string;
  stems: [string, string, string, string];
}

const BAND_PRESETS: MixPreset[] = [
  {
    id: 'rhythm-lead',
    name: 'Worship Foundation',
    desc: 'Kick · Acoustic Guitar · Main Vocal · Keys 1L',
    stems: ['drum-kick', 'guitar', 'main-vocal', 'keyboard-1l'],
  },
  {
    id: 'electric-groove',
    name: 'Full Band Drive',
    desc: 'Snare · Electric Guitar · Harmony Vocal · Bass',
    stems: ['drum-snare', 'electric-guitar', 'vocal', 'bass'],
  },
  {
    id: 'perc-keys',
    name: 'Ambient Keys & Kit',
    desc: 'Hi-Hat · Acoustic Guitar · Main Vocal · Keys 2L',
    stems: ['drum-hihath', 'guitar', 'main-vocal', 'keyboard-2l'],
  },
  {
    id: 'toms-stereo',
    name: 'Dynamic Percussion',
    desc: 'Drum Toms · Electric Guitar · Main Vocal · Keys 2R',
    stems: ['drum-toms', 'electric-guitar', 'main-vocal', 'keyboard-2r'],
  },
];

const INITIAL_CHANNELS: ChannelData[] = [
  {
    id: 1,
    name: 'Drums & Percussion',
    role: 'Rhythm Foundation',
    accent: '#2563eb',
    accentSoft: '#eff6ff',
    stemId: 'drum-kick',
    trim: 52,
    reverb: 18,
    pan: 0,
    muted: false,
    solo: false,
    fader: 76,
    eq: { high: 58, midFreq: 42, midGain: 48, low: 62 },
    comp: { attack: 45, release: 45, threshold: 52 },
  },
  {
    id: 2,
    name: 'Guitar / Piano',
    role: 'Harmonic Drive',
    accent: '#0d9488',
    accentSoft: '#f0fdfa',
    stemId: 'guitar',
    trim: 50,
    reverb: 32,
    pan: -18,
    muted: false,
    solo: false,
    fader: 72,
    eq: { high: 60, midFreq: 55, midGain: 52, low: 42 },
    comp: { attack: 50, release: 52, threshold: 56 },
  },
  {
    id: 3,
    name: 'Vocals',
    role: 'Lead Presence',
    accent: '#d97706',
    accentSoft: '#fffbeb',
    stemId: 'main-vocal',
    trim: 56,
    reverb: 38,
    pan: 0,
    muted: false,
    solo: false,
    fader: 80,
    eq: { high: 62, midFreq: 64, midGain: 60, low: 36 },
    comp: { attack: 32, release: 46, threshold: 48 },
  },
  {
    id: 4,
    name: 'Keys & Bass',
    role: 'Warmth & Space',
    accent: '#7c3aed',
    accentSoft: '#f5f3ff',
    stemId: 'keyboard-1l',
    trim: 50,
    reverb: 28,
    pan: 18,
    muted: false,
    solo: false,
    fader: 70,
    eq: { high: 54, midFreq: 46, midGain: 48, low: 56 },
    comp: { attack: 55, release: 58, threshold: 54 },
  },
];

const HELP_INFO: Record<string, { title: string; desc: string }> = {
  trim: {
    title: 'Trim (Input Gain)',
    desc: 'Sets input sensitivity before EQ and compression. Aim for healthy signal around 0 dB without pushing the channel meter into red clipping.',
  },
  reverb: {
    title: 'Reverb Send',
    desc: 'Controls how much of this channel feeds the global reverb processor. Keep drums tight and add subtle space to vocals and guitars.',
  },
  pan: {
    title: 'Stereo Pan',
    desc: 'Places the instrument left or right across the stereo image. Keep kick, bass, and lead vocals centered while spreading guitars and keys.',
  },
  mute: {
    title: 'Channel Mute',
    desc: 'Silences the channel immediately without moving the fader. Essential for muting unused instruments between songs.',
  },
  solo: {
    title: 'Solo (PFL)',
    desc: 'Isolates one or more soloed channels so you can inspect tone, noise, or dynamics clearly without altering the saved balance.',
  },
  fader: {
    title: 'Channel Fader',
    desc: 'Adjusts the final channel balance in the mix. 0 dB sits at the 75% mark; small 2–3 dB adjustments create clear separation.',
  },
  eqHigh: {
    title: 'EQ — High Shelf (8 kHz)',
    desc: 'Adds air, shimmer, and articulation above 8 kHz, or tames harsh cymbals and vocal sibilance when turned down.',
  },
  eqMidFreq: {
    title: 'EQ — Mid Frequency Sweep',
    desc: 'Selects the center frequency from 250 Hz to 5 kHz. Sweep to locate boxy mud (300 Hz) or vocal clarity (2.5–3.5 kHz).',
  },
  eqMidGain: {
    title: 'EQ — Mid Gain',
    desc: 'Boosts or cuts the chosen mid frequency by up to ±12 dB. Cutting mud before boosting clarity yields a cleaner mix.',
  },
  eqLow: {
    title: 'EQ — Low Shelf (120 Hz)',
    desc: 'Shapes low-end weight around 120 Hz. Trim lows on vocals and acoustic guitar to leave room for kick drum and bass.',
  },
  compAttack: {
    title: 'Compressor — Attack',
    desc: 'Controls how fast compression engages after peaks cross threshold. Slower attack preserves drum punch; faster attack tames vocal spikes.',
  },
  compRelease: {
    title: 'Compressor — Release',
    desc: 'Sets how quickly gain returns to normal once signal drops below threshold. Match tempo so compression breathes smoothly.',
  },
  compThreshold: {
    title: 'Compressor — Threshold',
    desc: 'Sets the level where gain reduction starts. Lower values apply heavier compression; aim for 3–6 dB reduction on vocal peaks.',
  },
  reverbSize: {
    title: 'Reverb Room Size',
    desc: 'Adjusts virtual room decay from tight studio ambience (0.6 s) to expansive sanctuary hall (3.4 s).',
  },
  masterReverb: {
    title: 'Master Reverb Return',
    desc: 'Controls the global wet return level blended into the main stereo bus.',
  },
  master: {
    title: 'Master Stereo Bus',
    desc: 'Sums all 4 channels and global reverb into the main Left/Right output. Watch the stereo meters to keep peaks cleanly below 0 dBFS.',
  },
};

// ─────────────────────────────────────────────
// Audio Mapping Helpers
// ─────────────────────────────────────────────
const faderToGain = (val: number) => {
  if (val <= 0.5) return 0;
  // Map 0..100 so 75 = 1.0 (0 dB), 100 = 2.0 (+6 dB)
  const db = val <= 75 ? -48 + (val / 75) * 48 : ((val - 75) / 25) * 6;
  return Math.pow(10, db / 20);
};

const faderToDbLabel = (val: number) => {
  if (val <= 0.5) return '-∞ dB';
  const db = val <= 75 ? -48 + (val / 75) * 48 : ((val - 75) / 25) * 6;
  return `${db > 0 ? '+' : ''}${db.toFixed(1)} dB`;
};

const trimToDb = (val: number) => ((val - 50) / 50) * 18;
const eqToDb = (val: number) => ((val - 50) / 50) * 12;
const midFreqHz = (val: number) => 250 * Math.pow(20, val / 100); // 250 Hz .. 5000 Hz
const compAttackSec = (val: number) => 0.001 + (val / 100) * 0.099; // 1 ms .. 100 ms
const compReleaseSec = (val: number) => 0.04 + (val / 100) * 0.56; // 40 ms .. 600 ms
const compThresholdDb = (val: number) => -48 + (val / 100) * 48; // -48 dB .. 0 dB
const reverbDecaySec = (val: number) => 0.6 + (val / 100) * 2.8; // 0.6 s .. 3.4 s

const formatTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const createImpulseBuffer = (ctx: AudioContext, seconds: number) => {
  const rate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(rate * seconds));
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.6);
      data[i] = (Math.random() * 2 - 1) * decay * 0.6;
    }
  }
  return impulse;
};

// ─────────────────────────────────────────────
// Precision Rotary Knob
// ─────────────────────────────────────────────
interface KnobProps {
  value: number;
  defaultValue: number;
  onChange: (v: number) => void;
  size?: number;
  color: string;
  label: string;
  displayValue: string;
  active?: boolean;
  onActivate?: () => void;
  onHelp?: () => void;
}

const Knob: React.FC<KnobProps> = ({
  value,
  defaultValue,
  onChange,
  size = 42,
  color,
  label,
  displayValue,
  active = false,
  onActivate,
  onHelp,
}) => {
  const uid = useId();
  const dragging = useRef(false);
  const startY = useRef(0);
  const startVal = useRef(0);

  const angle = -140 + (value / 100) * 280;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.34;
  const arcR = size * 0.43;

  const toXY = (deg: number, radius: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  };

  const trackStart = toXY(-140, arcR);
  const trackEnd = toXY(140, arcR);
  const valEnd = toXY(angle, arcR);
  const pointerInner = toXY(angle, r * 0.25);
  const pointerOuter = toXY(angle, r * 0.85);
  const largeValArc = angle + 140 > 180 ? 1 : 0;

  const onPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    dragging.current = true;
    startY.current = e.clientY;
    startVal.current = value;
    onActivate?.();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    e.stopPropagation();
    const delta = (startY.current - e.clientY) * 0.55;
    onChange(Math.round(Math.min(100, Math.max(0, startVal.current + delta))));
  };

  const endDrag = () => {
    dragging.current = false;
  };

  return (
    <div className="flex flex-col items-center gap-0.5 select-none">
      <div
        className="p-1.5 -m-1.5 flex items-center justify-center rounded-full"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={() => onChange(defaultValue)}
        title={`${label}: ${displayValue} (Double-click to reset)`}
        style={{ cursor: 'ns-resize', touchAction: 'none' }}
      >
      <div
        className={`relative rounded-full transition-shadow ${
          active ? 'ring-2 ring-offset-1 ring-blue-500/70' : ''
        }`}
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <linearGradient id={`cap-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
          {/* Background track arc */}
          <path
            d={`M ${trackStart.x} ${trackStart.y} A ${arcR} ${arcR} 0 1 1 ${trackEnd.x} ${trackEnd.y}`}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Active arc */}
          {value > 0.5 && (
            <path
              d={`M ${trackStart.x} ${trackStart.y} A ${arcR} ${arcR} 0 ${largeValArc} 1 ${valEnd.x} ${valEnd.y}`}
              fill="none"
              stroke={color}
              strokeWidth="2.75"
              strokeLinecap="round"
            />
          )}
          {/* Machined knob bezel */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill={`url(#cap-${uid})`}
            stroke={active ? color : '#94a3b8'}
            strokeWidth={active ? '1.4' : '1'}
          />
          {/* Indicator line */}
          <line
            x1={pointerInner.x}
            y1={pointerInner.y}
            x2={pointerOuter.x}
            y2={pointerOuter.y}
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      </div>
      <div className="flex items-center gap-1 leading-none">
        <button
          type="button"
          onClick={() => onActivate?.()}
          className={`text-[10px] font-bold tracking-tight cursor-pointer ${
            active ? 'text-blue-600 underline' : 'text-slate-600'
          }`}
        >
          {label}
        </button>
        {onHelp && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onHelp();
            }}
            aria-label={`Help for ${label}`}
            className="w-3.5 h-3.5 rounded-full bg-amber-100 hover:bg-amber-500 text-amber-700 hover:text-white flex items-center justify-center transition-colors shrink-0"
          >
            <HelpCircle size={9} />
          </button>
        )}
      </div>
      <span className="text-[9px] font-mono font-semibold tabular-nums text-slate-500 leading-none">
        {displayValue}
      </span>
    </div>
  );
};

// ─────────────────────────────────────────────
// Precision Vertical Fader
// ─────────────────────────────────────────────
interface FaderProps {
  value: number;
  defaultValue?: number;
  onChange: (v: number) => void;
  height?: number;
  color: string;
  label?: string;
  active?: boolean;
  onActivate?: () => void;
}

const VertFader: React.FC<FaderProps> = ({
  value,
  defaultValue = 75,
  onChange,
  height = 148,
  color,
  label = 'Volume Fader',
  active = false,
  onActivate,
}) => {
  const dragging = useRef(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const updateFromPointer = (clientY: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const usable = rect.height - 28;
    const rel = rect.bottom - 14 - clientY;
    const pct = Math.min(100, Math.max(0, (rel / usable) * 100));
    onChange(Math.round(pct));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    dragging.current = true;
    onActivate?.();
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
    updateFromPointer(e.clientY);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    e.stopPropagation();
    updateFromPointer(e.clientY);
  };

  const endDrag = () => {
    dragging.current = false;
  };

  const capBottom = (value / 100) * (height - 28);

  return (
    <div
      ref={trackRef}
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={() => onChange(defaultValue)}
      title="Drag fader (Double-click to reset to 0 dB)"
      className={`relative rounded-xl select-none cursor-ns-resize bg-slate-100 border shadow-inner transition-shadow ${
        active ? 'border-blue-500 ring-2 ring-blue-500/25' : 'border-slate-300/80'
      }`}
      style={{ width: 34, height, touchAction: 'none' }}
    >
      {/* Unity 0 dB tick highlight (75%) */}
      <div
        className="absolute left-0.5 right-0.5 h-0.5 rounded-full"
        style={{ bottom: `${14 + 0.75 * (height - 28)}px`, backgroundColor: `${color}55` }}
      />
      {/* Scale ticks */}
      {[0, 25, 50, 75, 100].map((pct) => (
        <div
          key={pct}
          className="absolute left-1.5 right-1.5 h-px bg-slate-300/80 pointer-events-none"
          style={{ bottom: `${14 + (pct / 100) * (height - 28)}px` }}
        />
      ))}
      {/* Center slot */}
      <div className="absolute left-1/2 top-3 bottom-3 w-1 -translate-x-1/2 rounded-full bg-slate-300/90 shadow-inner pointer-events-none" />
      {/* Active fill from bottom */}
      <div
        className="absolute left-1/2 bottom-3 w-1 -translate-x-1/2 rounded-full pointer-events-none"
        style={{ height: Math.max(0, capBottom), backgroundColor: `${color}80` }}
      />
      {/* Machined Silver Fader Cap */}
      <div
        className="absolute left-0.5 right-0.5 rounded-md pointer-events-none flex flex-col items-center justify-center gap-0.5 border border-slate-400/80"
        style={{
          bottom: capBottom,
          height: 28,
          background: 'linear-gradient(180deg, #ffffff 0%, #e2e8f0 55%, #cbd5e1 100%)',
          boxShadow: '0 2px 6px rgba(15,23,42,0.18), inset 0 1px 0 rgba(255,255,255,0.9)',
        }}
      >
        <div className="w-4 h-px bg-slate-400/70" />
        <div className="w-4 h-0.5 rounded-full" style={{ backgroundColor: color }} />
        <div className="w-4 h-px bg-slate-400/70" />
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Segmented LED Meter
// ─────────────────────────────────────────────
const LevelMeter: React.FC<{ level: number; height?: number; width?: number }> = ({
  level,
  height = 148,
  width = 8,
}) => {
  const clamped = Math.min(100, Math.max(0, level));
  return (
    <div
      className="rounded-md bg-slate-900/90 border border-slate-300/70 p-0.5 flex flex-col-reverse overflow-hidden"
      style={{ width, height }}
    >
      <div
        className="w-full rounded-sm transition-[height] duration-75"
        style={{
          height: `${clamped}%`,
          background:
            clamped > 85
              ? 'linear-gradient(to top, #10b981 0%, #f59e0b 68%, #ef4444 92%)'
              : clamped > 60
              ? 'linear-gradient(to top, #10b981 0%, #f59e0b 85%)'
              : '#10b981',
        }}
      />
    </div>
  );
};

// ─────────────────────────────────────────────
// Live Mini EQ Curve Visualizer
// ─────────────────────────────────────────────
const EQCurvePreview: React.FC<{
  eq: ChannelData['eq'];
  accent: string;
}> = ({ eq, accent }) => {
  const w = 156;
  const h = 34;
  const midY = h / 2;
  const lowY = midY - ((eq.low - 50) / 50) * 11;
  const midX = 36 + (eq.midFreq / 100) * 84;
  const midPeakY = midY - ((eq.midGain - 50) / 50) * 12;
  const highY = midY - ((eq.high - 50) / 50) * 11;

  const path = `M 0 ${lowY.toFixed(1)} C 24 ${lowY.toFixed(1)}, ${(midX - 24).toFixed(1)} ${midPeakY.toFixed(
    1
  )}, ${midX.toFixed(1)} ${midPeakY.toFixed(1)} C ${(midX + 24).toFixed(1)} ${midPeakY.toFixed(1)}, ${
    w - 24
  } ${highY.toFixed(1)}, ${w} ${highY.toFixed(1)}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-8 rounded-lg bg-white border border-slate-200/80">
      <line x1="0" y1={midY} x2={w} y2={midY} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="2 2" />
      <path d={path} fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
      <circle cx={midX} cy={midPeakY} r="2.5" fill={accent} />
    </svg>
  );
};

// ─────────────────────────────────────────────
// Pan Slider
// ─────────────────────────────────────────────
const PanSlider: React.FC<{
  value: number;
  accent: string;
  active?: boolean;
  onActivate?: () => void;
  onChange: (v: number) => void;
}> = ({ value, accent, active = false, onActivate, onChange }) => {
  const dragging = useRef(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const panLabel = value === 0 ? 'C' : `${Math.abs(value)}${value < 0 ? 'L' : 'R'}`;

  const updateFromClientX = (clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onChange(Math.round(pct * 200 - 100));
  };

  return (
    <div className="w-full space-y-1 select-none">
      <div className="flex items-center justify-between text-[9px] font-bold text-slate-500">
        <button
          type="button"
          onClick={() => onActivate?.()}
          className={`cursor-pointer ${active ? 'text-blue-600 underline' : 'text-slate-500'}`}
        >
          PAN
        </button>
        <span className="font-mono tabular-nums" style={{ color: accent }}>
          {panLabel}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-[8px] font-bold text-slate-400">L</span>
        <div
          ref={trackRef}
          role="slider"
          aria-label="Stereo Pan"
          aria-valuemin={-100}
          aria-valuemax={100}
          aria-valuenow={value}
          onPointerDown={(e) => {
            e.stopPropagation();
            e.preventDefault();
            dragging.current = true;
            onActivate?.();
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Ignore
            }
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!dragging.current) return;
            e.stopPropagation();
            updateFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            dragging.current = false;
          }}
          onPointerCancel={() => {
            dragging.current = false;
          }}
          onDoubleClick={() => onChange(0)}
          title="Drag pan (Double-click to center)"
          className={`flex-1 relative h-4 rounded-full bg-slate-200 border cursor-ew-resize flex items-center ${
            active ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-slate-300/70'
          }`}
          style={{ touchAction: 'none' }}
        >
          <div className="absolute top-1/2 left-1/2 w-px h-3 -translate-x-1/2 -translate-y-1/2 bg-slate-400 pointer-events-none" />
          <div
            className="absolute top-1 bottom-1 rounded-full pointer-events-none"
            style={{
              backgroundColor: accent,
              left: value < 0 ? `${50 + value / 2}%` : '50%',
              width: `${Math.abs(value) / 2}%`,
            }}
          />
          <div
            className="absolute w-3 h-3 rounded-full bg-white border-2 shadow-xs -translate-x-1/2 pointer-events-none"
            style={{ left: `${50 + value / 2}%`, borderColor: accent }}
          />
        </div>
        <span className="text-[8px] font-bold text-slate-400">R</span>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Audio Nodes Per Channel
// ─────────────────────────────────────────────
interface ChannelNodes {
  audio: HTMLAudioElement;
  trimGain: GainNode;
  eqLow: BiquadFilterNode;
  eqMid: BiquadFilterNode;
  eqHigh: BiquadFilterNode;
  comp: DynamicsCompressorNode;
  pan: StereoPannerNode;
  channelGain: GainNode;
  reverbSend: GainNode;
  analyser: AnalyserNode;
}

type ChannelParamKey =
  | 'trim'
  | 'reverb'
  | 'pan'
  | 'fader'
  | 'eq.high'
  | 'eq.midFreq'
  | 'eq.midGain'
  | 'eq.low'
  | 'comp.attack'
  | 'comp.release'
  | 'comp.threshold';

type ActiveControlTarget =
  | { scope: 'ch'; chId: number; param: ChannelParamKey }
  | { scope: 'master'; param: 'masterFader' | 'masterReverb' | 'reverbSize' };

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────
export const VirtualMixer: React.FC = () => {
  const [channels, setChannels] = useState<ChannelData[]>(INITIAL_CHANNELS);
  const [masterFader, setMasterFader] = useState(80);
  const [masterReverb, setMasterReverb] = useState(28);
  const [reverbSize, setReverbSize] = useState(48);
  const [scrollLocked, setScrollLocked] = useState(false);
  const [activeControl, setActiveControl] = useState<ActiveControlTarget | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [toneActive, setToneActive] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [showTracksLibrary, setShowTracksLibrary] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [info, setInfo] = useState<{ title: string; desc: string } | null>(null);

  const [chMeters, setChMeters] = useState<number[]>([0, 0, 0, 0]);
  const [chGr, setChGr] = useState<number[]>([0, 0, 0, 0]);
  const [masterMeters, setMasterMeters] = useState<[number, number]>([0, 0]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const chNodesRef = useRef<ChannelNodes[]>([]);
  const convolverRef = useRef<ConvolverNode | null>(null);
  const reverbReturnRef = useRef<GainNode | null>(null);
  const masterFaderRef = useRef<GainNode | null>(null);
  const masterAnalyserLRef = useRef<AnalyserNode | null>(null);
  const masterAnalyserRRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const customUrlsRef = useRef<string[]>([]);
  const scrollDeckRef = useRef<HTMLDivElement | null>(null);
  const stripRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrubTrackRef = useRef<HTMLDivElement | null>(null);
  const scrubbingRef = useRef(false);

  const [scrollState, setScrollState] = useState({
    hasOverflow: false,
    canLeft: false,
    canRight: false,
    thumbLeftPct: 0,
    thumbWidthPct: 100,
    activeStrip: 0,
  });

  const resolveStemUrl = (ch: ChannelData) => {
    if (ch.customUrl) return ch.customUrl;
    return STEM_CATALOG.find((s) => s.id === ch.stemId)?.url || STEM_CATALOG[0].url;
  };

  // Initialize complete 4-channel Web Audio DSP graph
  const ensureAudioGraph = useCallback(() => {
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      return audioCtxRef.current;
    }

    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();

    const masterFaderGain = ctx.createGain();
    masterFaderGain.gain.value = faderToGain(masterFader);

    const convolver = ctx.createConvolver();
    convolver.buffer = createImpulseBuffer(ctx, reverbDecaySec(reverbSize));

    const reverbReturn = ctx.createGain();
    reverbReturn.gain.value = (masterReverb / 100) * 0.75;
    convolver.connect(reverbReturn);
    reverbReturn.connect(masterFaderGain);

    const splitter = ctx.createChannelSplitter(2);
    const analyserL = ctx.createAnalyser();
    const analyserR = ctx.createAnalyser();
    analyserL.fftSize = 128;
    analyserR.fftSize = 128;

    masterFaderGain.connect(splitter);
    splitter.connect(analyserL, 0);
    splitter.connect(analyserR, 1);
    masterFaderGain.connect(ctx.destination);

    const anySoloAtInit = channels.some((c) => c.solo);
    const nodes: ChannelNodes[] = channels.map((ch) => {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.loop = true;
      audio.src = resolveStemUrl(ch);

      const src = ctx.createMediaElementSource(audio);
      const trimGain = ctx.createGain();
      trimGain.gain.value = Math.pow(10, trimToDb(ch.trim) / 20);

      const eqLow = ctx.createBiquadFilter();
      eqLow.type = 'lowshelf';
      eqLow.frequency.value = 120;
      eqLow.gain.value = eqToDb(ch.eq.low);

      const eqMid = ctx.createBiquadFilter();
      eqMid.type = 'peaking';
      eqMid.Q.value = 1.2;
      eqMid.frequency.value = midFreqHz(ch.eq.midFreq);
      eqMid.gain.value = eqToDb(ch.eq.midGain);

      const eqHigh = ctx.createBiquadFilter();
      eqHigh.type = 'highshelf';
      eqHigh.frequency.value = 8000;
      eqHigh.gain.value = eqToDb(ch.eq.high);

      const comp = ctx.createDynamicsCompressor();
      comp.ratio.value = 4;
      comp.knee.value = 6;
      comp.attack.value = compAttackSec(ch.comp.attack);
      comp.release.value = compReleaseSec(ch.comp.release);
      comp.threshold.value = compThresholdDb(ch.comp.threshold);

      const pan = ctx.createStereoPanner();
      pan.pan.value = ch.pan / 100;

      const channelGain = ctx.createGain();
      const isAudible = !ch.muted && (!anySoloAtInit || ch.solo);
      channelGain.gain.value = isAudible ? faderToGain(ch.fader) : 0;

      const reverbSend = ctx.createGain();
      reverbSend.gain.value = (ch.reverb / 100) * 0.85;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;

      src.connect(trimGain);
      trimGain.connect(eqLow);
      eqLow.connect(eqMid);
      eqMid.connect(eqHigh);
      eqHigh.connect(comp);
      comp.connect(pan);
      pan.connect(channelGain);
      channelGain.connect(analyser);
      analyser.connect(masterFaderGain);

      channelGain.connect(reverbSend);
      reverbSend.connect(convolver);

      return {
        audio,
        trimGain,
        eqLow,
        eqMid,
        eqHigh,
        comp,
        pan,
        channelGain,
        reverbSend,
        analyser,
      };
    });

    audioCtxRef.current = ctx;
    chNodesRef.current = nodes;
    convolverRef.current = convolver;
    reverbReturnRef.current = reverbReturn;
    masterFaderRef.current = masterFaderGain;
    masterAnalyserLRef.current = analyserL;
    masterAnalyserRRef.current = analyserR;

    return ctx;
  }, [channels, masterFader, masterReverb, reverbSize]);

  // Synchronize parameters in real time
  useEffect(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state === 'closed') return;
    const t = ctx.currentTime;
    const anySolo = channels.some((c) => c.solo);

    channels.forEach((ch, idx) => {
      const n = chNodesRef.current[idx];
      if (!n) return;

      const isAudible = !ch.muted && (!anySolo || ch.solo);
      const gainVal = isAudible ? faderToGain(ch.fader) : 0;

      n.trimGain.gain.setTargetAtTime(Math.pow(10, trimToDb(ch.trim) / 20), t, 0.03);
      n.eqLow.gain.setTargetAtTime(eqToDb(ch.eq.low), t, 0.03);
      n.eqMid.frequency.setTargetAtTime(midFreqHz(ch.eq.midFreq), t, 0.03);
      n.eqMid.gain.setTargetAtTime(eqToDb(ch.eq.midGain), t, 0.03);
      n.eqHigh.gain.setTargetAtTime(eqToDb(ch.eq.high), t, 0.03);

      n.comp.attack.setTargetAtTime(compAttackSec(ch.comp.attack), t, 0.03);
      n.comp.release.setTargetAtTime(compReleaseSec(ch.comp.release), t, 0.03);
      n.comp.threshold.setTargetAtTime(compThresholdDb(ch.comp.threshold), t, 0.03);

      n.pan.pan.setTargetAtTime(ch.pan / 100, t, 0.03);
      n.channelGain.gain.setTargetAtTime(gainVal, t, 0.03);
      n.reverbSend.gain.setTargetAtTime((ch.reverb / 100) * 0.85, t, 0.03);
    });

    masterFaderRef.current?.gain.setTargetAtTime(faderToGain(masterFader), t, 0.03);
    reverbReturnRef.current?.gain.setTargetAtTime((masterReverb / 100) * 0.75, t, 0.03);
  }, [channels, masterFader, masterReverb]);

  // Regenerate reverb impulse when room size adjusts (debounced)
  useEffect(() => {
    const ctx = audioCtxRef.current;
    const conv = convolverRef.current;
    if (!ctx || !conv || ctx.state === 'closed') return;
    const timer = window.setTimeout(() => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed' && convolverRef.current) {
        convolverRef.current.buffer = createImpulseBuffer(audioCtxRef.current, reverbDecaySec(reverbSize));
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [reverbSize]);

  // Real-time level meters & drift guard
  useEffect(() => {
    let rafId = 0;
    const timeBuf = new Float32Array(128);

    const readRmsPct = (analyser: AnalyserNode | null) => {
      if (!analyser) return 0;
      analyser.getFloatTimeDomainData(timeBuf);
      let sumSq = 0;
      for (let i = 0; i < timeBuf.length; i++) {
        sumSq += timeBuf[i] * timeBuf[i];
      }
      const rms = Math.sqrt(sumSq / timeBuf.length);
      if (rms < 0.0005) return 0;
      const db = 20 * Math.log10(rms);
      return Math.min(100, Math.max(0, ((db + 54) / 54) * 100));
    };

    const tick = () => {
      const nodes = chNodesRef.current;
      if (nodes.length === 4 && (isPlaying || micActive || toneActive)) {
        setChMeters(nodes.map((n) => readRmsPct(n.analyser)));
        setChGr(nodes.map((n) => Math.min(100, Math.max(0, Math.abs(n.comp.reduction) * 5))));
        setMasterMeters([
          readRmsPct(masterAnalyserLRef.current),
          readRmsPct(masterAnalyserRRef.current),
        ]);

        if (isPlaying && nodes[0]) {
          const refTime = nodes[0].audio.currentTime;
          setElapsedSec(refTime);
          for (let i = 1; i < nodes.length; i++) {
            const a = nodes[i].audio;
            if (!a.paused && Math.abs(a.currentTime - refTime) > 0.09) {
              a.currentTime = refTime;
            }
          }
        }
      } else {
        setChMeters((prev) => (prev.some((v) => v > 0.5) ? prev.map((v) => Math.max(0, v - 6)) : prev));
        setChGr((prev) => (prev.some((v) => v > 0.5) ? prev.map((v) => Math.max(0, v - 8)) : prev));
        setMasterMeters(([l, r]) =>
          l > 0.5 || r > 0.5 ? [Math.max(0, l - 6), Math.max(0, r - 6)] : [0, 0]
        );
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, micActive, toneActive]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      chNodesRef.current.forEach((n) => n.audio.pause());
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      try {
        oscRef.current?.stop();
      } catch {
        // Ignore stopped oscillator
      }
      audioCtxRef.current?.close().catch(() => {});
      customUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  // Transport Play / Stop
  const togglePlay = async () => {
    setStatusError(null);
    const ctx = ensureAudioGraph();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const nodes = chNodesRef.current;
    if (isPlaying) {
      nodes.forEach((n) => n.audio.pause());
      setIsPlaying(false);
      return;
    }

    setIsLoading(true);
    try {
      const targetTime = nodes[0]?.audio.currentTime || 0;
      nodes.forEach((n) => {
        if (Number.isFinite(targetTime) && n.audio.readyState >= 1) {
          n.audio.currentTime = targetTime;
        }
      });
      await Promise.all(nodes.map((n) => n.audio.play()));
      setIsPlaying(true);
    } catch {
      setStatusError('Could not start audio playback. Click Play again or verify audio files.');
      nodes.forEach((n) => n.audio.pause());
      setIsPlaying(false);
    } finally {
      setIsLoading(false);
    }
  };

  // 1 kHz Sound Check Tone
  const toggleSoundCheck = async () => {
    setStatusError(null);
    const ctx = ensureAudioGraph();
    if (ctx.state === 'suspended') await ctx.resume();

    if (toneActive) {
      try {
        oscRef.current?.stop();
      } catch {
        // Ignore
      }
      oscRef.current = null;
      setToneActive(false);
      return;
    }

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.value = 1000;
    g.gain.value = 0.08;
    osc.connect(g);
    g.connect(masterFaderRef.current || ctx.destination);
    osc.start();
    oscRef.current = osc;
    setToneActive(true);
    window.setTimeout(() => {
      try {
        osc.stop();
      } catch {
        // Ignore
      }
      oscRef.current = null;
      setToneActive(false);
    }, 900);
  };

  // Live Microphone Routing into Channel 3 (Vocals)
  const toggleMic = async () => {
    setStatusError(null);
    if (micActive) {
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      micSourceRef.current?.disconnect();
      micStreamRef.current = null;
      micSourceRef.current = null;
      setMicActive(false);
      return;
    }

    try {
      const ctx = ensureAudioGraph();
      if (ctx.state === 'suspended') await ctx.resume();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const micSource = ctx.createMediaStreamSource(stream);
      const vocalNode = chNodesRef.current[2];
      if (vocalNode) {
        micSource.connect(vocalNode.trimGain);
      } else {
        micSource.connect(masterFaderRef.current || ctx.destination);
      }
      micStreamRef.current = stream;
      micSourceRef.current = micSource;
      setMicActive(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Microphone permission denied';
      setStatusError(`Microphone unavailable: ${msg}`);
    }
  };

  // Top-bar MP3 Upload (loads into Channel 1 or selected target; user can also load per-channel)
  const handleCustomUpload = async (channelIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setStatusError(null);
    const objectUrl = URL.createObjectURL(file);
    customUrlsRef.current.push(objectUrl);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');

    setChannels((prev) =>
      prev.map((c, idx) =>
        idx === channelIndex ? { ...c, customUrl: objectUrl, customName: cleanName } : c
      )
    );

    const ctx = ensureAudioGraph();
    if (ctx.state === 'suspended') await ctx.resume();
    const node = chNodesRef.current[channelIndex];
    if (node) {
      const wasPlaying = isPlaying;
      node.audio.src = objectUrl;
      node.audio.load();
      if (wasPlaying) {
        node.audio.currentTime = chNodesRef.current[0]?.audio.currentTime || 0;
        node.audio.play().catch(() => {});
      }
    }
  };

  const handleStemChange = async (channelIndex: number, stemId: string) => {
    const stem = STEM_CATALOG.find((s) => s.id === stemId);
    if (!stem) return;

    setChannels((prev) =>
      prev.map((c, idx) =>
        idx === channelIndex ? { ...c, stemId, customUrl: undefined, customName: undefined } : c
      )
    );

    const node = chNodesRef.current[channelIndex];
    if (node) {
      const wasPlaying = isPlaying;
      const syncPos = chNodesRef.current[0]?.audio.currentTime || 0;
      node.audio.src = stem.url;
      node.audio.load();
      if (wasPlaying) {
        node.audio.addEventListener(
          'canplay',
          () => {
            node.audio.currentTime = syncPos;
            node.audio.play().catch(() => {});
          },
          { once: true }
        );
      }
    }
  };

  // Open and solo-play any of the 12 tracks directly inside its matching mixer channel
  const openTrackSolo = async (stem: StemOption) => {
    setStatusError(null);
    const targetIdx = stem.defaultChannel;
    setChannels((prev) =>
      prev.map((c, idx) =>
        idx === targetIdx
          ? { ...c, stemId: stem.id, customUrl: undefined, customName: undefined, muted: false, solo: true }
          : { ...c, solo: false }
      )
    );

    const ctx = ensureAudioGraph();
    if (ctx.state === 'suspended') await ctx.resume();

    const nodes = chNodesRef.current;
    const targetNode = nodes[targetIdx];
    if (targetNode) {
      targetNode.audio.src = stem.url;
      targetNode.audio.load();
      setIsLoading(true);
      try {
        await Promise.all(
          nodes.map((n, idx) => {
            if (idx === targetIdx) {
              n.audio.currentTime = 0;
            } else if (nodes[0]?.audio.readyState >= 1) {
              n.audio.currentTime = 0;
            }
            return n.audio.play();
          })
        );
        setIsPlaying(true);
      } catch {
        setStatusError(`Could not open ${stem.fileName}. Click Play Stems to retry.`);
      } finally {
        setIsLoading(false);
      }
    }
    scrollToStrip(targetIdx);
  };

  // Load a 4-channel band preset across all 4 strips and play cleanly
  const applyBandPreset = async (preset: MixPreset) => {
    setStatusError(null);
    setChannels((prev) =>
      prev.map((c, idx) => ({
        ...c,
        stemId: preset.stems[idx],
        customUrl: undefined,
        customName: undefined,
        muted: false,
        solo: false,
      }))
    );

    const ctx = ensureAudioGraph();
    if (ctx.state === 'suspended') await ctx.resume();

    const nodes = chNodesRef.current;
    setIsLoading(true);
    try {
      nodes.forEach((n, idx) => {
        const stem = STEM_CATALOG.find((s) => s.id === preset.stems[idx]);
        if (stem) {
          n.audio.src = stem.url;
          n.audio.load();
          n.audio.currentTime = 0;
        }
      });
      await Promise.all(nodes.map((n) => n.audio.play()));
      setIsPlaying(true);
    } catch {
      setStatusError('Could not load preset tracks. Click Play Stems to retry.');
    } finally {
      setIsLoading(false);
    }
  };

  const clearAllSolos = () => {
    setChannels((prev) => prev.map((c) => ({ ...c, solo: false, muted: false })));
  };

  const updateCh = (id: number, patch: Partial<ChannelData>) => {
    setChannels((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const resetChannel = (id: number) => {
    const def = INITIAL_CHANNELS.find((c) => c.id === id);
    if (!def) return;
    setChannels((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...def,
              stemId: c.stemId,
              customUrl: c.customUrl,
              customName: c.customName,
            }
          : c
      )
    );
  };

  const resetAll = () => {
    setChannels((prev) =>
      INITIAL_CHANNELS.map((def, idx) => ({
        ...def,
        stemId: prev[idx]?.stemId || def.stemId,
        customUrl: prev[idx]?.customUrl,
        customName: prev[idx]?.customName,
      }))
    );
    setMasterFader(80);
    setMasterReverb(28);
    setReverbSize(48);
  };

  const syncScrollMetrics = useCallback(() => {
    const el = scrollDeckRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);
    const hasOverflow = maxScroll > 6;
    const thumbWidthPct = scrollWidth > 0 ? Math.min(100, (clientWidth / scrollWidth) * 100) : 100;
    const thumbLeftPct =
      maxScroll > 0 ? (scrollLeft / maxScroll) * (100 - thumbWidthPct) : 0;

    // Identify which strip is closest to the viewport center
    const center = scrollLeft + clientWidth / 2;
    let closestIdx = 0;
    let closestDist = Infinity;
    stripRefs.current.forEach((node, idx) => {
      if (!node) return;
      const stripCenter = node.offsetLeft + node.offsetWidth / 2;
      const dist = Math.abs(stripCenter - center);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    setScrollState({
      hasOverflow,
      canLeft: scrollLeft > 4,
      canRight: scrollLeft < maxScroll - 4,
      thumbLeftPct,
      thumbWidthPct,
      activeStrip: closestIdx,
    });
  }, []);

  useEffect(() => {
    const el = scrollDeckRef.current;
    if (!el) return;
    syncScrollMetrics();
    const ro = new ResizeObserver(() => syncScrollMetrics());
    ro.observe(el);
    window.addEventListener('resize', syncScrollMetrics);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncScrollMetrics);
    };
  }, [syncScrollMetrics]);

  const scrollByStrip = (dir: -1 | 1) => {
    const el = scrollDeckRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 232, behavior: 'smooth' });
  };

  const scrollToStrip = (index: number) => {
    const el = scrollDeckRef.current;
    const target = stripRefs.current[index];
    if (!el || !target) return;
    el.scrollTo({
      left: Math.max(0, target.offsetLeft - 8),
      behavior: 'smooth',
    });
  };

  const scrubToClientX = (clientX: number) => {
    const deck = scrollDeckRef.current;
    const track = scrubTrackRef.current;
    if (!deck || !track) return;
    const rect = track.getBoundingClientRect();
    const maxScroll = Math.max(0, deck.scrollWidth - deck.clientWidth);
    if (rect.width <= 0 || maxScroll <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    deck.scrollLeft = ratio * maxScroll;
  };

  const anySolo = channels.some((c) => c.solo);

  // Resolve live metadata & setter for whichever knob/fader/pan was last touched
  const activeMeta = (() => {
    if (!activeControl) return null;
    if (activeControl.scope === 'master') {
      if (activeControl.param === 'masterFader') {
        return {
          title: 'Master Output · Main Fader',
          accent: '#2563eb',
          min: 0,
          max: 100,
          value: masterFader,
          defaultValue: 80,
          displayValue: faderToDbLabel(masterFader),
          setValue: setMasterFader,
        };
      }
      if (activeControl.param === 'reverbSize') {
        return {
          title: 'Master FX · Reverb Size',
          accent: '#4f46e5',
          min: 0,
          max: 100,
          value: reverbSize,
          defaultValue: 48,
          displayValue: `${reverbDecaySec(reverbSize).toFixed(1)}s`,
          setValue: setReverbSize,
        };
      }
      return {
        title: 'Master FX · Reverb Return',
        accent: '#4f46e5',
        min: 0,
        max: 100,
        value: masterReverb,
        defaultValue: 28,
        displayValue: `${masterReverb}%`,
        setValue: setMasterReverb,
      };
    }

    const ch = channels.find((c) => c.id === activeControl.chId);
    if (!ch) return null;
    const prefix = `CH ${ch.id} ${ch.name.split(' ')[0]}`;
    switch (activeControl.param) {
      case 'trim':
        return {
          title: `${prefix} · Trim`,
          accent: ch.accent,
          min: 0,
          max: 100,
          value: ch.trim,
          defaultValue: 50,
          displayValue: `${trimToDb(ch.trim) > 0 ? '+' : ''}${trimToDb(ch.trim).toFixed(1)} dB`,
          setValue: (v: number) => updateCh(ch.id, { trim: v }),
        };
      case 'reverb':
        return {
          title: `${prefix} · Reverb Send`,
          accent: ch.accent,
          min: 0,
          max: 100,
          value: ch.reverb,
          defaultValue: 25,
          displayValue: `${ch.reverb}%`,
          setValue: (v: number) => updateCh(ch.id, { reverb: v }),
        };
      case 'pan':
        return {
          title: `${prefix} · Stereo Pan`,
          accent: ch.accent,
          min: -100,
          max: 100,
          value: ch.pan,
          defaultValue: 0,
          displayValue: ch.pan === 0 ? 'C' : `${Math.abs(ch.pan)}${ch.pan < 0 ? 'L' : 'R'}`,
          setValue: (v: number) => updateCh(ch.id, { pan: v }),
        };
      case 'fader':
        return {
          title: `${prefix} · Channel Fader`,
          accent: ch.accent,
          min: 0,
          max: 100,
          value: ch.fader,
          defaultValue: 75,
          displayValue: faderToDbLabel(ch.fader),
          setValue: (v: number) => updateCh(ch.id, { fader: v }),
        };
      case 'eq.high':
        return {
          title: `${prefix} · EQ High`,
          accent: ch.accent,
          min: 0,
          max: 100,
          value: ch.eq.high,
          defaultValue: 50,
          displayValue: `${eqToDb(ch.eq.high) > 0 ? '+' : ''}${eqToDb(ch.eq.high).toFixed(1)} dB`,
          setValue: (v: number) => updateCh(ch.id, { eq: { ...ch.eq, high: v } }),
        };
      case 'eq.midFreq':
        return {
          title: `${prefix} · EQ Mid Freq`,
          accent: ch.accent,
          min: 0,
          max: 100,
          value: ch.eq.midFreq,
          defaultValue: 50,
          displayValue:
            midFreqHz(ch.eq.midFreq) >= 1000
              ? `${(midFreqHz(ch.eq.midFreq) / 1000).toFixed(1)} kHz`
              : `${Math.round(midFreqHz(ch.eq.midFreq))} Hz`,
          setValue: (v: number) => updateCh(ch.id, { eq: { ...ch.eq, midFreq: v } }),
        };
      case 'eq.midGain':
        return {
          title: `${prefix} · EQ Mid Gain`,
          accent: ch.accent,
          min: 0,
          max: 100,
          value: ch.eq.midGain,
          defaultValue: 50,
          displayValue: `${eqToDb(ch.eq.midGain) > 0 ? '+' : ''}${eqToDb(ch.eq.midGain).toFixed(1)} dB`,
          setValue: (v: number) => updateCh(ch.id, { eq: { ...ch.eq, midGain: v } }),
        };
      case 'eq.low':
        return {
          title: `${prefix} · EQ Low`,
          accent: ch.accent,
          min: 0,
          max: 100,
          value: ch.eq.low,
          defaultValue: 50,
          displayValue: `${eqToDb(ch.eq.low) > 0 ? '+' : ''}${eqToDb(ch.eq.low).toFixed(1)} dB`,
          setValue: (v: number) => updateCh(ch.id, { eq: { ...ch.eq, low: v } }),
        };
      case 'comp.attack':
        return {
          title: `${prefix} · Comp Attack`,
          accent: ch.accent,
          min: 0,
          max: 100,
          value: ch.comp.attack,
          defaultValue: 45,
          displayValue: `${Math.round(compAttackSec(ch.comp.attack) * 1000)} ms`,
          setValue: (v: number) => updateCh(ch.id, { comp: { ...ch.comp, attack: v } }),
        };
      case 'comp.release':
        return {
          title: `${prefix} · Comp Release`,
          accent: ch.accent,
          min: 0,
          max: 100,
          value: ch.comp.release,
          defaultValue: 50,
          displayValue: `${Math.round(compReleaseSec(ch.comp.release) * 1000)} ms`,
          setValue: (v: number) => updateCh(ch.id, { comp: { ...ch.comp, release: v } }),
        };
      case 'comp.threshold':
        return {
          title: `${prefix} · Comp Threshold`,
          accent: ch.accent,
          min: 0,
          max: 100,
          value: ch.comp.threshold,
          defaultValue: 55,
          displayValue: `${Math.round(compThresholdDb(ch.comp.threshold))} dB`,
          setValue: (v: number) => updateCh(ch.id, { comp: { ...ch.comp, threshold: v } }),
        };
    }
  })();

  const isCtrlActive = (
    scope: 'ch' | 'master',
    param: string,
    chId?: number
  ) => {
    if (!activeControl || activeControl.scope !== scope) return false;
    if (scope === 'master') return activeControl.param === param;
    return activeControl.scope === 'ch' && activeControl.chId === chId && activeControl.param === param;
  };

  return (
    <section
      aria-label="4-Channel Practice Console"
      className="w-full min-w-0 rounded-[1.75rem] bg-white border border-slate-200/90 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.08)] overflow-hidden"
    >
      {/* ══════════════════════════════════════
          CONSOLE HEADER & TRANSPORT BAR
      ══════════════════════════════════════ */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-gradient-to-b from-slate-50 to-white border-b border-slate-200/80">
        {/* Console Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-sm shadow-blue-600/20">
            <Logo size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-black tracking-tight text-slate-900">
                Sound Shepherd <span className="text-blue-600">Console</span>
              </h2>
              <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md tabular-nums">
                4-CH + MAIN
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500">
              Synchronized multi-track rehearsal desk with live EQ, dynamics &amp; reverb
            </p>
          </div>
        </div>

        {/* Transport & Utility Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Playhead Timer */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200/80 font-mono text-xs font-bold tabular-nums text-slate-700">
            <span
              className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-500' : 'bg-slate-400'}`}
            />
            <span>{formatTime(elapsedSec)}</span>
          </div>

          {/* Play / Stop */}
          <button
            type="button"
            onClick={togglePlay}
            disabled={isLoading}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider text-white transition-all shadow-sm cursor-pointer ${
              isLoading
                ? 'bg-slate-400 cursor-wait'
                : isPlaying
                ? 'bg-orange-600 hover:bg-orange-500 shadow-orange-500/25'
                : 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/25'
            }`}
          >
            {isPlaying ? <Square size={13} fill="white" /> : <Play size={13} fill="white" />}
            <span>{isLoading ? 'Loading' : isPlaying ? 'Stop' : 'Play Stems'}</span>
          </button>

          {/* 1 kHz Check */}
          <button
            type="button"
            onClick={toggleSoundCheck}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              toneActive
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="Play 1 kHz reference tone"
          >
            <Volume2 size={14} />
            <span>Check</span>
          </button>

          {/* Mic Live */}
          <button
            type="button"
            onClick={toggleMic}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              micActive
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="Route live microphone into Channel 3 (Vocals)"
          >
            {micActive ? <MicOff size={14} /> : <Mic size={14} />}
            <span>{micActive ? 'Mic Live' : 'Mic'}</span>
          </button>

          {/* Built-in 12 Tracks Library */}
          <button
            type="button"
            onClick={() => setShowTracksLibrary((p) => !p)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              showTracksLibrary
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="Browse and open all 12 MP3 tracks from /tracks"
          >
            <FolderOpen size={14} />
            <span>Tracks (12)</span>
          </button>

          {/* Upload Audio to Ch 1 or Mix */}
          <label
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-all cursor-pointer"
            title="Load a custom MP3 or WAV file into Channel 1"
          >
            <input
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => handleCustomUpload(0, e)}
            />
            <Upload size={14} />
            <span>Upload MP3</span>
          </label>

          {/* Reset Console */}
          <button
            type="button"
            onClick={resetAll}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-all cursor-pointer"
            title="Reset all faders, EQs, and compressors"
          >
            <RotateCcw size={14} />
            <span className="hidden md:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════
          12-TRACK BUILT-IN PRACTICE LIBRARY DRAWER
      ══════════════════════════════════════ */}
      <AnimatePresence>
        {showTracksLibrary && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-slate-200 bg-slate-50/90"
          >
            <div className="p-4 sm:p-5 space-y-4">
              {/* Top row: Header + 4-Channel Full Band Action */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <Layers size={15} className="text-indigo-600" />
                    Built-In Practice Tracks ({STEM_CATALOG.length} MP3 Files)
                  </h3>
                  <p className="text-[11px] font-medium text-slate-500">
                    Open any track directly in solo mode or assign tracks across Channels 1–4 to practice full band mixing.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {anySolo && (
                    <button
                      type="button"
                      onClick={clearAllSolos}
                      className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200 hover:bg-amber-200 transition-colors cursor-pointer"
                    >
                      Un-Solo (Hear All 4 Channels)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowTracksLibrary(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer"
                    aria-label="Close tracks library"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Quick 4-Channel Band Presets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {BAND_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyBandPreset(preset)}
                    className="text-left p-2.5 rounded-xl bg-white border border-slate-200/90 hover:border-blue-400 hover:shadow-xs transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-slate-800 group-hover:text-blue-600">
                        {preset.name}
                      </span>
                      <span className="text-[9px] font-mono font-bold uppercase text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                        Load 4-CH
                      </span>
                    </div>
                    <p className="text-[10px] font-medium text-slate-500 mt-0.5 truncate">
                      {preset.desc}
                    </p>
                  </button>
                ))}
              </div>

              {/* All 12 Individual MP3 Files */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                {STEM_CATALOG.map((stem) => {
                  const assignedChannels = channels
                    .map((c, idx) => (!c.customUrl && c.stemId === stem.id ? idx : -1))
                    .filter((idx) => idx !== -1);
                  const isAssigned = assignedChannels.length > 0;

                  return (
                    <div
                      key={stem.id}
                      className={`p-3 rounded-xl border transition-all flex flex-col justify-between gap-2.5 ${
                        isAssigned
                          ? 'bg-blue-50/50 border-blue-300 shadow-xs'
                          : 'bg-white border-slate-200/90'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {stem.group}
                          </div>
                          <div className="text-xs font-black text-slate-900 truncate">
                            {stem.label}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 truncate">
                            /tracks/{stem.fileName}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => openTrackSolo(stem)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-wider shrink-0 shadow-xs transition-colors cursor-pointer"
                          title={`Open and solo ${stem.fileName} on Channel ${stem.defaultChannel + 1}`}
                        >
                          <Play size={10} fill="white" />
                          <span>Open</span>
                        </button>
                      </div>

                      {/* Assign to any of the 4 channels */}
                      <div className="flex items-center justify-between gap-1 pt-2 border-t border-slate-200/70">
                        <span className="text-[9px] font-bold uppercase text-slate-400">
                          Assign:
                        </span>
                        <div className="flex items-center gap-1">
                          {channels.map((ch, chIdx) => {
                            const activeOnThisCh = !ch.customUrl && ch.stemId === stem.id;
                            return (
                              <button
                                key={ch.id}
                                type="button"
                                onClick={() => handleStemChange(chIdx, stem.id)}
                                className={`px-2 py-0.5 rounded text-[9px] font-mono font-black border transition-all cursor-pointer ${
                                  activeOnThisCh
                                    ? 'text-white shadow-2xs'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                                style={
                                  activeOnThisCh
                                    ? { backgroundColor: ch.accent, borderColor: ch.accent }
                                    : undefined
                                }
                              >
                                CH{ch.id}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inline Status Warning Banner (replaces window.alert) */}
      <AnimatePresence>
        {statusError && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-rose-50 border-b border-rose-200 px-5 py-2.5 flex items-center justify-between gap-3 text-xs font-semibold text-rose-700"
          >
            <div className="flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{statusError}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusError(null)}
              className="text-rose-500 hover:text-rose-800 cursor-pointer"
              aria-label="Dismiss error"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════
          HORIZONTAL STRIP NAVIGATOR & MIX LOCK
      ══════════════════════════════════════ */}
      {scrollState.hasOverflow && (
        <div className="px-3 sm:px-5 py-2 bg-slate-50 border-b border-slate-200/90 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByStrip(-1)}
              disabled={!scrollState.canLeft}
              aria-label="Scroll mixer left"
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center shrink-0 shadow-xs transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>

            <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {channels.map((ch, idx) => {
                const isActive = scrollState.activeStrip === idx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => scrollToStrip(idx)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider whitespace-nowrap border transition-all cursor-pointer shrink-0 ${
                      isActive
                        ? 'text-white shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                    style={
                      isActive
                        ? { backgroundColor: ch.accent, borderColor: ch.accent }
                        : undefined
                    }
                  >
                    CH {ch.id} · {ch.name.split(' ')[0]}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => scrollToStrip(4)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider whitespace-nowrap border transition-all cursor-pointer shrink-0 ${
                  scrollState.activeStrip === 4
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Master
              </button>
            </div>

            <button
              type="button"
              onClick={() => scrollByStrip(1)}
              disabled={!scrollState.canRight}
              aria-label="Scroll mixer right"
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center shrink-0 shadow-xs transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>

            {/* Mix Lock Toggle: Freezes touch swipe on the mixer deck so hands can focus on knobs & faders */}
            <button
              type="button"
              onClick={() => setScrollLocked((p) => !p)}
              aria-pressed={scrollLocked}
              title="Lock touch scrolling on the mixer surface while adjusting knobs and faders"
              className={`flex items-center gap-1 px-2.5 h-8 rounded-lg text-[10px] font-black uppercase tracking-wider border shrink-0 transition-all cursor-pointer ${
                scrollLocked
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {scrollLocked ? <Lock size={13} /> : <Unlock size={13} />}
              <span className="hidden sm:inline">{scrollLocked ? 'Locked' : 'Lock Scroll'}</span>
            </button>
          </div>

          {/* Interactive Scrubbable Scroll Indicator Track */}
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 shrink-0">
              Slide
            </span>
            <div
              ref={scrubTrackRef}
              onPointerDown={(e) => {
                scrubbingRef.current = true;
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                scrubToClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (!scrubbingRef.current) return;
                scrubToClientX(e.clientX);
              }}
              onPointerUp={() => {
                scrubbingRef.current = false;
              }}
              onPointerCancel={() => {
                scrubbingRef.current = false;
              }}
              role="scrollbar"
              aria-label="Mixer horizontal scroll position"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(scrollState.thumbLeftPct)}
              className="flex-1 relative h-3 rounded-full bg-slate-200/90 border border-slate-300/70 cursor-ew-resize touch-none overflow-hidden"
            >
              <div
                className="absolute top-0.5 bottom-0.5 rounded-full bg-blue-600 shadow-xs transition-[left] duration-75"
                style={{
                  left: `${scrollState.thumbLeftPct}%`,
                  width: `${scrollState.thumbWidthPct}%`,
                }}
              />
            </div>
            <span className="text-[9px] font-mono font-bold text-slate-500 shrink-0 tabular-nums">
              {scrollState.activeStrip === 4 ? 'MAIN' : `CH 0${scrollState.activeStrip + 1}`}/5
            </span>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════
          ACTIVE CONTROL FINE-TUNE BAR (Touch Precision Strip)
      ══════════════════════════════════════ */}
      {activeMeta && (
        <div className="px-3 sm:px-5 py-2 bg-blue-50/75 border-b border-blue-200/80 flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 min-w-[170px]">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: activeMeta.accent }}
            />
            <span className="text-[11px] font-black text-slate-800 truncate">
              {activeMeta.title}
            </span>
            <span className="text-[11px] font-mono font-bold tabular-nums text-blue-700 bg-white px-2 py-0.5 rounded-md border border-blue-200">
              {activeMeta.displayValue}
            </span>
          </div>

          <div className="flex-1 min-w-[180px] flex items-center gap-2">
            <button
              type="button"
              onClick={() => activeMeta.setValue(Math.max(activeMeta.min, activeMeta.value - 2))}
              aria-label="Decrease value"
              className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Minus size={14} />
            </button>
            <input
              type="range"
              min={activeMeta.min}
              max={activeMeta.max}
              value={activeMeta.value}
              aria-label={`Fine-tune ${activeMeta.title}`}
              onChange={(e) => activeMeta.setValue(Number(e.target.value))}
              className="flex-1 h-2 rounded-full accent-blue-600 cursor-pointer"
              style={{ touchAction: 'none' }}
            />
            <button
              type="button"
              onClick={() => activeMeta.setValue(Math.min(activeMeta.max, activeMeta.value + 2))}
              aria-label="Increase value"
              className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Plus size={14} />
            </button>
            <button
              type="button"
              onClick={() => activeMeta.setValue(activeMeta.defaultValue)}
              className="px-2.5 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[10px] font-bold uppercase text-slate-600 shrink-0 cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setActiveControl(null)}
              aria-label="Close fine-tune bar"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════
          4-CHANNEL + MASTER CONSOLE DECK
      ══════════════════════════════════════ */}
      <div className="relative">
        {/* Left & Right Off-Screen Edge Indicators */}
        {scrollState.hasOverflow && scrollState.canLeft && (
          <div className="pointer-events-none absolute inset-y-0 left-0 w-5 z-10 bg-gradient-to-r from-slate-900/10 to-transparent" />
        )}
        {scrollState.hasOverflow && scrollState.canRight && (
          <div className="pointer-events-none absolute inset-y-0 right-0 w-6 z-10 bg-gradient-to-l from-slate-900/12 to-transparent" />
        )}

        <div
          ref={scrollDeckRef}
          onScroll={syncScrollMetrics}
          className={`w-full mixer-scrollbar bg-slate-100/70 ${
            scrollLocked ? 'overflow-x-hidden touch-pan-y' : 'overflow-x-auto snap-x snap-proximity'
          }`}
        >
          <div className="grid grid-cols-[repeat(4,minmax(224px,1fr))_196px] min-w-[1092px] divide-x divide-slate-200/90">
            {/* 4 INPUT CHANNELS */}
            {channels.map((ch, idx) => {
              const activeStemLabel =
                ch.customName ||
                STEM_CATALOG.find((s) => s.id === ch.stemId)?.label ||
                'Audio Stem';
              const isDimmedBySolo = anySolo && !ch.solo;

              return (
                <div
                  key={ch.id}
                  ref={(el) => {
                    stripRefs.current[idx] = el;
                  }}
                  className="snap-start flex flex-col bg-gradient-to-b from-white via-slate-50/60 to-slate-100/60"
                >
                {/* Top Color Rail */}
                <div className="h-1.5 w-full" style={{ backgroundColor: ch.accent }} />

                {/* 1. Channel Header & Stem Selector */}
                <div className="px-3 py-2.5 border-b border-slate-200/80 bg-white space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span
                      className="text-[10px] font-mono font-black tracking-wider px-1.5 py-0.5 rounded"
                      style={{ color: ch.accent, backgroundColor: ch.accentSoft }}
                    >
                      CH 0{ch.id}
                    </span>
                    <div className="flex items-center gap-1">
                      <label
                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors"
                        title={`Upload custom audio to Channel ${ch.id}`}
                      >
                        <input
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) => handleCustomUpload(idx, e)}
                        />
                        <Upload size={12} />
                      </label>
                      <button
                        type="button"
                        onClick={() => resetChannel(ch.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors"
                        title={`Reset Channel ${ch.id}`}
                      >
                        <RotateCcw size={12} />
                      </button>
                    </div>
                  </div>

                  <select
                    aria-label={`Select audio stem for Channel ${ch.id}`}
                    value={ch.customUrl ? '__custom__' : ch.stemId}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') {
                        handleStemChange(idx, e.target.value);
                      }
                    }}
                    className="w-full text-[11px] font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 outline-none focus:border-blue-500 cursor-pointer"
                  >
                    {ch.customUrl && (
                      <option value="__custom__">Custom: {ch.customName}</option>
                    )}
                    {STEM_CATALOG.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.group}: {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Input Trim, Reverb Send & Stereo Pan */}
                <div className="px-3 py-3 border-b border-slate-200/80 space-y-2.5">
                  <div className="grid grid-cols-2 gap-2 justify-items-center">
                    <Knob
                      value={ch.trim}
                      defaultValue={50}
                      onChange={(v) => updateCh(ch.id, { trim: v })}
                      size={40}
                      color={ch.accent}
                      label="Trim"
                      displayValue={`${trimToDb(ch.trim) > 0 ? '+' : ''}${trimToDb(ch.trim).toFixed(1)} dB`}
                      active={isCtrlActive('ch', 'trim', ch.id)}
                      onActivate={() => setActiveControl({ scope: 'ch', chId: ch.id, param: 'trim' })}
                      onHelp={() => setInfo(HELP_INFO.trim)}
                    />
                    <Knob
                      value={ch.reverb}
                      defaultValue={25}
                      onChange={(v) => updateCh(ch.id, { reverb: v })}
                      size={40}
                      color={ch.accent}
                      label="Reverb"
                      displayValue={`${ch.reverb}%`}
                      active={isCtrlActive('ch', 'reverb', ch.id)}
                      onActivate={() => setActiveControl({ scope: 'ch', chId: ch.id, param: 'reverb' })}
                      onHelp={() => setInfo(HELP_INFO.reverb)}
                    />
                  </div>
                  <PanSlider
                    value={ch.pan}
                    accent={ch.accent}
                    active={isCtrlActive('ch', 'pan', ch.id)}
                    onActivate={() => setActiveControl({ scope: 'ch', chId: ch.id, param: 'pan' })}
                    onChange={(v) => updateCh(ch.id, { pan: v })}
                  />
                </div>

                {/* 3. Parametric 4-Control EQ Section */}
                <div className="px-3 py-2.5 border-b border-slate-200/80 bg-slate-50/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
                      <Sliders size={11} style={{ color: ch.accent }} />
                      Equalizer
                    </span>
                    <span className="text-[9px] font-mono text-slate-400">±12 dB</span>
                  </div>

                  <EQCurvePreview eq={ch.eq} accent={ch.accent} />

                  <div className="grid grid-cols-2 gap-x-2 gap-y-2 justify-items-center pt-0.5">
                    <Knob
                      value={ch.eq.high}
                      defaultValue={50}
                      onChange={(v) => updateCh(ch.id, { eq: { ...ch.eq, high: v } })}
                      size={38}
                      color={ch.accent}
                      label="High"
                      displayValue={`${eqToDb(ch.eq.high) > 0 ? '+' : ''}${eqToDb(ch.eq.high).toFixed(1)} dB`}
                      active={isCtrlActive('ch', 'eq.high', ch.id)}
                      onActivate={() => setActiveControl({ scope: 'ch', chId: ch.id, param: 'eq.high' })}
                      onHelp={() => setInfo(HELP_INFO.eqHigh)}
                    />
                    <Knob
                      value={ch.eq.midFreq}
                      defaultValue={50}
                      onChange={(v) => updateCh(ch.id, { eq: { ...ch.eq, midFreq: v } })}
                      size={38}
                      color={ch.accent}
                      label="Mid Freq"
                      displayValue={
                        midFreqHz(ch.eq.midFreq) >= 1000
                          ? `${(midFreqHz(ch.eq.midFreq) / 1000).toFixed(1)}k`
                          : `${Math.round(midFreqHz(ch.eq.midFreq))}`
                      }
                      active={isCtrlActive('ch', 'eq.midFreq', ch.id)}
                      onActivate={() => setActiveControl({ scope: 'ch', chId: ch.id, param: 'eq.midFreq' })}
                      onHelp={() => setInfo(HELP_INFO.eqMidFreq)}
                    />
                    <Knob
                      value={ch.eq.midGain}
                      defaultValue={50}
                      onChange={(v) => updateCh(ch.id, { eq: { ...ch.eq, midGain: v } })}
                      size={38}
                      color={ch.accent}
                      label="Mid Gain"
                      displayValue={`${eqToDb(ch.eq.midGain) > 0 ? '+' : ''}${eqToDb(ch.eq.midGain).toFixed(1)} dB`}
                      active={isCtrlActive('ch', 'eq.midGain', ch.id)}
                      onActivate={() => setActiveControl({ scope: 'ch', chId: ch.id, param: 'eq.midGain' })}
                      onHelp={() => setInfo(HELP_INFO.eqMidGain)}
                    />
                    <Knob
                      value={ch.eq.low}
                      defaultValue={50}
                      onChange={(v) => updateCh(ch.id, { eq: { ...ch.eq, low: v } })}
                      size={38}
                      color={ch.accent}
                      label="Low"
                      displayValue={`${eqToDb(ch.eq.low) > 0 ? '+' : ''}${eqToDb(ch.eq.low).toFixed(1)} dB`}
                      active={isCtrlActive('ch', 'eq.low', ch.id)}
                      onActivate={() => setActiveControl({ scope: 'ch', chId: ch.id, param: 'eq.low' })}
                      onHelp={() => setInfo(HELP_INFO.eqLow)}
                    />
                  </div>
                </div>

                {/* 4. Dynamics Compressor Section */}
                <div className="px-3 py-2.5 border-b border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Compressor
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-mono font-bold text-slate-400">GR</span>
                      <div className="w-12 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-amber-500 transition-[width] duration-75"
                          style={{ width: `${chGr[idx]}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1 justify-items-center">
                    <Knob
                      value={ch.comp.attack}
                      defaultValue={45}
                      onChange={(v) => updateCh(ch.id, { comp: { ...ch.comp, attack: v } })}
                      size={34}
                      color={ch.accent}
                      label="Atk"
                      displayValue={`${Math.round(compAttackSec(ch.comp.attack) * 1000)}ms`}
                      active={isCtrlActive('ch', 'comp.attack', ch.id)}
                      onActivate={() => setActiveControl({ scope: 'ch', chId: ch.id, param: 'comp.attack' })}
                      onHelp={() => setInfo(HELP_INFO.compAttack)}
                    />
                    <Knob
                      value={ch.comp.release}
                      defaultValue={50}
                      onChange={(v) => updateCh(ch.id, { comp: { ...ch.comp, release: v } })}
                      size={34}
                      color={ch.accent}
                      label="Rel"
                      displayValue={`${Math.round(compReleaseSec(ch.comp.release) * 1000)}ms`}
                      active={isCtrlActive('ch', 'comp.release', ch.id)}
                      onActivate={() => setActiveControl({ scope: 'ch', chId: ch.id, param: 'comp.release' })}
                      onHelp={() => setInfo(HELP_INFO.compRelease)}
                    />
                    <Knob
                      value={ch.comp.threshold}
                      defaultValue={55}
                      onChange={(v) => updateCh(ch.id, { comp: { ...ch.comp, threshold: v } })}
                      size={34}
                      color={ch.accent}
                      label="Thresh"
                      displayValue={`${Math.round(compThresholdDb(ch.comp.threshold))}dB`}
                      active={isCtrlActive('ch', 'comp.threshold', ch.id)}
                      onActivate={() => setActiveControl({ scope: 'ch', chId: ch.id, param: 'comp.threshold' })}
                      onHelp={() => setInfo(HELP_INFO.compThreshold)}
                    />
                  </div>
                </div>

                {/* 5. Output Deck: Mute, Solo, Precision Fader & Meter */}
                <div className="px-3 py-3 flex flex-col items-center gap-3 bg-gradient-to-b from-slate-50/40 to-slate-100/80">
                  <div className="grid grid-cols-2 gap-1.5 w-full">
                    <button
                      type="button"
                      onClick={() => updateCh(ch.id, { muted: !ch.muted })}
                      className={`py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                        ch.muted
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-500/30'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Mute
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCh(ch.id, { solo: !ch.solo })}
                      className={`py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                        ch.solo
                          ? 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/30'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Solo
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-3">
                    <div className="flex flex-col justify-between h-[148px] text-[8px] font-mono text-slate-400 text-right select-none py-1">
                      <span>+6</span>
                      <span>0</span>
                      <span>-12</span>
                      <span>-24</span>
                      <span>-∞</span>
                    </div>
                    <VertFader
                      value={ch.fader}
                      defaultValue={75}
                      onChange={(v) => updateCh(ch.id, { fader: v })}
                      height={148}
                      color={ch.accent}
                      label={`${ch.name} fader`}
                      active={isCtrlActive('ch', 'fader', ch.id)}
                      onActivate={() => setActiveControl({ scope: 'ch', chId: ch.id, param: 'fader' })}
                    />
                    <LevelMeter
                      level={ch.muted || isDimmedBySolo ? 0 : chMeters[idx]}
                      height={148}
                      width={10}
                    />
                  </div>

                  <div className="flex items-center justify-between w-full px-1">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      {ch.muted ? 'MUTED' : isDimmedBySolo ? 'INACTIVE' : 'LEVEL'}
                    </span>
                    <span
                      className="text-[11px] font-mono font-bold tabular-nums"
                      style={{ color: ch.muted ? '#e11d48' : '#334155' }}
                    >
                      {faderToDbLabel(ch.fader)}
                    </span>
                  </div>
                </div>

                {/* 6. Integrated Scribble Strip Nameplate (Flush bottom, zero gap) */}
                <div
                  className="px-3 py-2.5 border-t border-amber-200/80 bg-gradient-to-b from-amber-50 to-amber-100/70 flex items-center justify-between gap-2"
                  style={{ borderBottom: `3px solid ${ch.accent}` }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black text-slate-900 truncate leading-tight">
                      {ch.name}
                    </div>
                    <div className="text-[10px] font-semibold text-amber-900/70 truncate">
                      {activeStemLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setInfo({
                        title: `CH 0${ch.id} — ${ch.name}`,
                        desc: `${ch.role}. Currently playing "${activeStemLabel}". Adjust Trim, EQ, Compressor, Pan, and Fader above to balance this instrument cleanly.`,
                      })
                    }
                    aria-label={`Channel ${ch.id} guide`}
                    className="w-7 h-7 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-sm transition-colors cursor-pointer"
                  >
                    <HelpCircle size={14} />
                  </button>
                </div>
              </div>
            );
          })}

          {/* ══════════════════════════════════════
              MASTER BUS STRIP (Aligned Edge-to-Edge)
          ══════════════════════════════════════ */}
          <div
            ref={(el) => {
              stripRefs.current[4] = el;
            }}
            className="snap-start flex flex-col bg-gradient-to-b from-slate-50 via-white to-slate-100"
          >
            {/* Top Master Color Rail */}
            <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 to-indigo-600" />

            {/* 1. Master Header */}
            <div className="px-3 py-2.5 border-b border-slate-200/80 bg-white space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-black tracking-wider px-1.5 py-0.5 rounded bg-slate-900 text-white">
                  MAIN L/R
                </span>
                <button
                  type="button"
                  onClick={() => setInfo(HELP_INFO.master)}
                  aria-label="Master bus help"
                  className="p-1 rounded-md text-amber-600 hover:bg-amber-50 cursor-pointer transition-colors"
                >
                  <HelpCircle size={14} />
                </button>
              </div>
              <div className="text-[11px] font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-center">
                Stereo Master Bus
              </div>
            </div>

            {/* 2. Global Reverb Processor */}
            <div className="px-3 py-3 border-b border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  <Sparkles size={11} className="text-indigo-600" />
                  Master FX
                </span>
                <span className="text-[9px] font-mono text-slate-400">HALL</span>
              </div>
              <div className="grid grid-cols-2 gap-1 justify-items-center">
                <Knob
                  value={reverbSize}
                  defaultValue={48}
                  onChange={setReverbSize}
                  size={40}
                  color="#4f46e5"
                  label="Size"
                  displayValue={`${reverbDecaySec(reverbSize).toFixed(1)}s`}
                  active={isCtrlActive('master', 'reverbSize')}
                  onActivate={() => setActiveControl({ scope: 'master', param: 'reverbSize' })}
                  onHelp={() => setInfo(HELP_INFO.reverbSize)}
                />
                <Knob
                  value={masterReverb}
                  defaultValue={28}
                  onChange={setMasterReverb}
                  size={40}
                  color="#4f46e5"
                  label="Return"
                  displayValue={`${masterReverb}%`}
                  active={isCtrlActive('master', 'masterReverb')}
                  onActivate={() => setActiveControl({ scope: 'master', param: 'masterReverb' })}
                  onHelp={() => setInfo(HELP_INFO.masterReverb)}
                />
              </div>
            </div>

            {/* 3. Mix Monitor & Solo Indicator */}
            <div className="px-3 py-3 border-b border-slate-200/80 bg-slate-50/70 space-y-2 flex-1 flex flex-col justify-center">
              <div className="rounded-xl bg-white border border-slate-200/90 p-2.5 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                  <span>BUS STATUS</span>
                  <span
                    className={`font-mono font-black ${
                      anySolo
                        ? 'text-amber-600'
                        : isPlaying
                        ? 'text-emerald-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {anySolo ? 'SOLO PFL' : isPlaying ? 'ACTIVE' : 'READY'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-600 pt-1 border-t border-slate-100">
                  <span>L Peak</span>
                  <span className="font-bold tabular-nums">{Math.round(masterMeters[0])}%</span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-600">
                  <span>R Peak</span>
                  <span className="font-bold tabular-nums">{Math.round(masterMeters[1])}%</span>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 leading-snug text-center px-1">
                Tip: Tap any knob or fader to lock and fine-tune it above.
              </p>
            </div>

            {/* 4. Master Fader & Dual Stereo VU Meter */}
            <div className="px-3 py-3 flex flex-col items-center gap-3 bg-gradient-to-b from-slate-50/40 to-slate-100/80">
              <div className="w-full py-1.5 rounded-lg bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest text-center">
                Main Mix
              </div>

              <div className="flex items-center justify-center gap-2.5">
                <div className="flex flex-col justify-between h-[148px] text-[8px] font-mono text-slate-400 text-right select-none py-1">
                  <span>+6</span>
                  <span>0</span>
                  <span>-12</span>
                  <span>-24</span>
                  <span>-∞</span>
                </div>
                <VertFader
                  value={masterFader}
                  defaultValue={80}
                  onChange={setMasterFader}
                  height={148}
                  color="#2563eb"
                  label="Master stereo fader"
                  active={isCtrlActive('master', 'masterFader')}
                  onActivate={() => setActiveControl({ scope: 'master', param: 'masterFader' })}
                />
                <div className="flex gap-1">
                  <LevelMeter level={masterMeters[0]} height={148} width={8} />
                  <LevelMeter level={masterMeters[1]} height={148} width={8} />
                </div>
              </div>

              <div className="flex items-center justify-between w-full px-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  OUT L/R
                </span>
                <span className="text-[11px] font-mono font-bold tabular-nums text-blue-700">
                  {faderToDbLabel(masterFader)}
                </span>
              </div>
            </div>

            {/* 5. Master Scribble Strip (Flush bottom, level with channel labels) */}
            <div
              className="px-3 py-2.5 border-t border-blue-200 bg-gradient-to-b from-blue-50 to-indigo-50 flex items-center justify-between gap-2"
              style={{ borderBottom: '3px solid #2563eb' }}
            >
              <div className="min-w-0">
                <div className="text-xs font-black text-slate-900 truncate leading-tight">
                  Master Output
                </div>
                <div className="text-[10px] font-semibold text-blue-700/80 truncate">
                  Main L/R Stereo
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInfo(HELP_INFO.master)}
                aria-label="Master output guide"
                className="w-7 h-7 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shrink-0 shadow-sm transition-colors cursor-pointer"
              >
                <HelpCircle size={14} />
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          CONTEXTUAL CONTROL GUIDE MODAL
      ══════════════════════════════════════ */}
      <AnimatePresence>
        {info && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setInfo(null)}
          >
            <motion.div
              initial={{ y: 20, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="rounded-2xl p-5 max-w-sm w-full bg-white border border-slate-200 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <HelpCircle size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-1.5">
                    {info.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">{info.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setInfo(null)}
                  className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer shrink-0"
                  aria-label="Close help dialog"
                >
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
