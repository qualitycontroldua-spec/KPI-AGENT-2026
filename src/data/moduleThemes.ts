import { DivisionId, ModuleId } from './divisionsConfig';

export interface ModuleTheme {
  id: ModuleId;
  accentHex: string;
  softBgHex: string;
  headerSurfaceClass: string;
  headerBorderClass: string;
  topBarBorderClass: string;
  eyebrowTextClass: string;
  iconBoxClass: string;
  codeBadgeActiveClass: string;
  sidebarActiveClass: string;
  sidebarHoverClass: string;
  cardAccentHoverClass: string;
  barFillClass: string;
  secondaryBarFillClass: string;
  primaryButtonClass: string;
  dividerAccentClass: string;
}

export const MODULE_THEMES: Record<ModuleId, ModuleTheme> = {
  overview: {
    id: 'overview',
    accentHex: '#2563eb',
    softBgHex: '#eff6ff',
    headerSurfaceClass: 'bg-gradient-to-r from-[#0f295c]/[0.06] via-blue-50/70 to-white',
    headerBorderClass: 'border-blue-200/90',
    topBarBorderClass: 'border-b-2 border-blue-600/80',
    eyebrowTextClass: 'text-blue-700',
    iconBoxClass: 'bg-blue-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-blue-600 text-white',
    sidebarActiveClass: 'bg-blue-50 text-blue-900 ring-1 ring-blue-200 font-semibold',
    sidebarHoverClass: 'hover:bg-blue-50/60 hover:text-blue-900',
    cardAccentHoverClass: 'hover:border-blue-300 hover:shadow-sm',
    barFillClass: 'bg-blue-600',
    secondaryBarFillClass: 'bg-[#0f295c]',
    primaryButtonClass: 'bg-[#0f295c] hover:bg-[#173a7d] text-white',
    dividerAccentClass: 'bg-blue-600',
  },
  activity: {
    id: 'activity',
    accentHex: '#059669',
    softBgHex: '#ecfdf5',
    headerSurfaceClass: 'bg-gradient-to-r from-emerald-100/60 via-emerald-50/60 to-white',
    headerBorderClass: 'border-emerald-200/90',
    topBarBorderClass: 'border-b-2 border-emerald-600/80',
    eyebrowTextClass: 'text-emerald-700',
    iconBoxClass: 'bg-emerald-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-emerald-600 text-white',
    sidebarActiveClass: 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200 font-semibold',
    sidebarHoverClass: 'hover:bg-emerald-50/60 hover:text-emerald-900',
    cardAccentHoverClass: 'hover:border-emerald-300 hover:shadow-sm',
    barFillClass: 'bg-emerald-600',
    secondaryBarFillClass: 'bg-teal-700',
    primaryButtonClass: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    dividerAccentClass: 'bg-emerald-600',
  },
  performance: {
    id: 'performance',
    accentHex: '#d97706',
    softBgHex: '#fffbeb',
    headerSurfaceClass: 'bg-gradient-to-r from-amber-100/70 via-amber-50/60 to-white',
    headerBorderClass: 'border-amber-200/90',
    topBarBorderClass: 'border-b-2 border-amber-500/85',
    eyebrowTextClass: 'text-amber-800',
    iconBoxClass: 'bg-amber-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-amber-600 text-white',
    sidebarActiveClass: 'bg-amber-50 text-amber-950 ring-1 ring-amber-200 font-semibold',
    sidebarHoverClass: 'hover:bg-amber-50/60 hover:text-amber-900',
    cardAccentHoverClass: 'hover:border-amber-300 hover:shadow-sm',
    barFillClass: 'bg-amber-500',
    secondaryBarFillClass: 'bg-[#0f295c]',
    primaryButtonClass: 'bg-amber-600 hover:bg-amber-700 text-white',
    dividerAccentClass: 'bg-amber-500',
  },
  attendance: {
    id: 'attendance',
    accentHex: '#4f46e5',
    softBgHex: '#eef2ff',
    headerSurfaceClass: 'bg-gradient-to-r from-indigo-100/70 via-indigo-50/60 to-white',
    headerBorderClass: 'border-indigo-200/90',
    topBarBorderClass: 'border-b-2 border-indigo-600/80',
    eyebrowTextClass: 'text-indigo-700',
    iconBoxClass: 'bg-indigo-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-indigo-600 text-white',
    sidebarActiveClass: 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200 font-semibold',
    sidebarHoverClass: 'hover:bg-indigo-50/60 hover:text-indigo-900',
    cardAccentHoverClass: 'hover:border-indigo-300 hover:shadow-sm',
    barFillClass: 'bg-indigo-600',
    secondaryBarFillClass: 'bg-[#0f295c]',
    primaryButtonClass: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    dividerAccentClass: 'bg-indigo-600',
  },
  divisions: {
    id: 'divisions',
    accentHex: '#e11d48',
    softBgHex: '#fff1f2',
    headerSurfaceClass: 'bg-gradient-to-r from-rose-100/65 via-rose-50/55 to-white',
    headerBorderClass: 'border-rose-200/90',
    topBarBorderClass: 'border-b-2 border-rose-600/80',
    eyebrowTextClass: 'text-rose-700',
    iconBoxClass: 'bg-rose-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-rose-600 text-white',
    sidebarActiveClass: 'bg-rose-50 text-rose-950 ring-1 ring-rose-200 font-semibold',
    sidebarHoverClass: 'hover:bg-rose-50/60 hover:text-rose-900',
    cardAccentHoverClass: 'hover:border-rose-300 hover:shadow-sm',
    barFillClass: 'bg-rose-600',
    secondaryBarFillClass: 'bg-[#0f295c]',
    primaryButtonClass: 'bg-rose-600 hover:bg-rose-700 text-white',
    dividerAccentClass: 'bg-rose-600',
  },
  reporting: {
    id: 'reporting',
    accentHex: '#0284c7',
    softBgHex: '#f0f9ff',
    headerSurfaceClass: 'bg-gradient-to-r from-sky-100/70 via-sky-50/60 to-white',
    headerBorderClass: 'border-sky-200/90',
    topBarBorderClass: 'border-b-2 border-sky-600/80',
    eyebrowTextClass: 'text-sky-700',
    iconBoxClass: 'bg-sky-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-sky-600 text-white',
    sidebarActiveClass: 'bg-sky-50 text-sky-950 ring-1 ring-sky-200 font-semibold',
    sidebarHoverClass: 'hover:bg-sky-50/60 hover:text-sky-900',
    cardAccentHoverClass: 'hover:border-sky-300 hover:shadow-sm',
    barFillClass: 'bg-sky-600',
    secondaryBarFillClass: 'bg-[#0f295c]',
    primaryButtonClass: 'bg-sky-600 hover:bg-sky-700 text-white',
    dividerAccentClass: 'bg-sky-600',
  },
  settings: {
    id: 'settings',
    accentHex: '#334155',
    softBgHex: '#f1f5f9',
    headerSurfaceClass: 'bg-gradient-to-r from-slate-200/70 via-slate-100/70 to-white',
    headerBorderClass: 'border-slate-300/90',
    topBarBorderClass: 'border-b-2 border-slate-600/80',
    eyebrowTextClass: 'text-slate-700',
    iconBoxClass: 'bg-slate-700 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-slate-700 text-white',
    sidebarActiveClass: 'bg-slate-100 text-slate-900 ring-1 ring-slate-300 font-semibold',
    sidebarHoverClass: 'hover:bg-slate-100 hover:text-slate-900',
    cardAccentHoverClass: 'hover:border-slate-400 hover:shadow-sm',
    barFillClass: 'bg-slate-700',
    secondaryBarFillClass: 'bg-blue-600',
    primaryButtonClass: 'bg-slate-800 hover:bg-slate-900 text-white',
    dividerAccentClass: 'bg-slate-600',
  },
};

export interface DivisionTheme {
  id: DivisionId;
  headerBgClass: string;
  barFillClass: string;
  softTintClass: string;
  iconColorClass: string;
  sidebarActiveClass: string;
  ringClass: string;
}

export const DIVISION_THEMES: Record<DivisionId, DivisionTheme> = {
  supervisor: {
    id: 'supervisor',
    headerBgClass: 'bg-[#0f295c]',
    barFillClass: 'bg-[#0f295c]',
    softTintClass: 'bg-blue-50/60 border-blue-200',
    iconColorClass: 'text-[#0f295c]',
    sidebarActiveClass: 'bg-blue-50 text-[#0f295c] ring-1 ring-blue-200 font-semibold',
    ringClass: 'ring-blue-200',
  },
  'team-leader': {
    id: 'team-leader',
    headerBgClass: 'bg-blue-700',
    barFillClass: 'bg-blue-600',
    softTintClass: 'bg-sky-50/60 border-sky-200',
    iconColorClass: 'text-blue-600',
    sidebarActiveClass: 'bg-sky-50 text-blue-900 ring-1 ring-sky-200 font-semibold',
    ringClass: 'ring-sky-200',
  },
  support: {
    id: 'support',
    headerBgClass: 'bg-teal-700',
    barFillClass: 'bg-teal-600',
    softTintClass: 'bg-teal-50/60 border-teal-200',
    iconColorClass: 'text-teal-600',
    sidebarActiveClass: 'bg-teal-50 text-teal-900 ring-1 ring-teal-200 font-semibold',
    ringClass: 'ring-teal-200',
  },
  qad: {
    id: 'qad',
    headerBgClass: 'bg-indigo-700',
    barFillClass: 'bg-indigo-600',
    softTintClass: 'bg-indigo-50/60 border-indigo-200',
    iconColorClass: 'text-indigo-600',
    sidebarActiveClass: 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200 font-semibold',
    ringClass: 'ring-indigo-200',
  },
};
