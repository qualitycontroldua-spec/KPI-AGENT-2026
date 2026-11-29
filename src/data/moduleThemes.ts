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
    headerSurfaceClass:
      'bg-gradient-to-r from-[#0f295c]/[0.08] via-blue-50/75 to-white/75 backdrop-blur-md dark:from-blue-950/65 dark:via-slate-900/80 dark:to-slate-900/70',
    headerBorderClass: 'border-white/75 dark:border-blue-500/25',
    topBarBorderClass: 'border-b-2 border-blue-600/80 dark:border-blue-500/70',
    eyebrowTextClass: 'text-blue-700 dark:text-blue-300',
    iconBoxClass: 'bg-blue-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-blue-600 text-white',
    sidebarActiveClass:
      'bg-blue-50/90 text-blue-900 ring-1 ring-blue-200 font-semibold dark:bg-blue-500/20 dark:text-blue-100 dark:ring-blue-400/35',
    sidebarHoverClass:
      'hover:bg-blue-50/60 hover:text-blue-900 dark:hover:bg-slate-800/70 dark:hover:text-blue-200',
    cardAccentHoverClass:
      'hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-sm',
    barFillClass: 'bg-blue-600 dark:bg-blue-500',
    secondaryBarFillClass: 'bg-[#0f295c] dark:bg-sky-400',
    primaryButtonClass:
      'bg-[#0f295c] hover:bg-[#173a7d] dark:bg-blue-600 dark:hover:bg-blue-500 text-white',
    dividerAccentClass: 'bg-blue-600 dark:bg-blue-500',
  },
  activity: {
    id: 'activity',
    accentHex: '#059669',
    softBgHex: '#ecfdf5',
    headerSurfaceClass:
      'bg-gradient-to-r from-emerald-100/70 via-emerald-50/65 to-white/75 backdrop-blur-md dark:from-emerald-950/55 dark:via-slate-900/80 dark:to-slate-900/70',
    headerBorderClass: 'border-white/75 dark:border-emerald-500/25',
    topBarBorderClass: 'border-b-2 border-emerald-600/80 dark:border-emerald-500/70',
    eyebrowTextClass: 'text-emerald-700 dark:text-emerald-300',
    iconBoxClass: 'bg-emerald-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-emerald-600 text-white',
    sidebarActiveClass:
      'bg-emerald-50/90 text-emerald-900 ring-1 ring-emerald-200 font-semibold dark:bg-emerald-500/20 dark:text-emerald-100 dark:ring-emerald-400/35',
    sidebarHoverClass:
      'hover:bg-emerald-50/60 hover:text-emerald-900 dark:hover:bg-slate-800/70 dark:hover:text-emerald-200',
    cardAccentHoverClass:
      'hover:border-emerald-300 dark:hover:border-emerald-500/50 hover:shadow-sm',
    barFillClass: 'bg-emerald-600 dark:bg-emerald-500',
    secondaryBarFillClass: 'bg-teal-700 dark:bg-teal-400',
    primaryButtonClass: 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white',
    dividerAccentClass: 'bg-emerald-600 dark:bg-emerald-500',
  },
  performance: {
    id: 'performance',
    accentHex: '#d97706',
    softBgHex: '#fffbeb',
    headerSurfaceClass:
      'bg-gradient-to-r from-amber-100/75 via-amber-50/65 to-white/75 backdrop-blur-md dark:from-amber-950/45 dark:via-slate-900/80 dark:to-slate-900/70',
    headerBorderClass: 'border-white/75 dark:border-amber-500/25',
    topBarBorderClass: 'border-b-2 border-amber-500/85 dark:border-amber-400/75',
    eyebrowTextClass: 'text-amber-800 dark:text-amber-300',
    iconBoxClass: 'bg-amber-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-amber-600 text-white',
    sidebarActiveClass:
      'bg-amber-50/90 text-amber-950 ring-1 ring-amber-200 font-semibold dark:bg-amber-500/20 dark:text-amber-100 dark:ring-amber-400/35',
    sidebarHoverClass:
      'hover:bg-amber-50/60 hover:text-amber-900 dark:hover:bg-slate-800/70 dark:hover:text-amber-200',
    cardAccentHoverClass:
      'hover:border-amber-300 dark:hover:border-amber-500/50 hover:shadow-sm',
    barFillClass: 'bg-amber-500',
    secondaryBarFillClass: 'bg-[#0f295c] dark:bg-sky-400',
    primaryButtonClass: 'bg-amber-600 hover:bg-amber-700 text-white',
    dividerAccentClass: 'bg-amber-500',
  },
  attendance: {
    id: 'attendance',
    accentHex: '#4f46e5',
    softBgHex: '#eef2ff',
    headerSurfaceClass:
      'bg-gradient-to-r from-indigo-100/75 via-indigo-50/65 to-white/75 backdrop-blur-md dark:from-indigo-950/55 dark:via-slate-900/80 dark:to-slate-900/70',
    headerBorderClass: 'border-white/75 dark:border-indigo-500/25',
    topBarBorderClass: 'border-b-2 border-indigo-600/80 dark:border-indigo-400/75',
    eyebrowTextClass: 'text-indigo-700 dark:text-indigo-300',
    iconBoxClass: 'bg-indigo-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-indigo-600 text-white',
    sidebarActiveClass:
      'bg-indigo-50/90 text-indigo-950 ring-1 ring-indigo-200 font-semibold dark:bg-indigo-500/20 dark:text-indigo-100 dark:ring-indigo-400/35',
    sidebarHoverClass:
      'hover:bg-indigo-50/60 hover:text-indigo-900 dark:hover:bg-slate-800/70 dark:hover:text-indigo-200',
    cardAccentHoverClass:
      'hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-sm',
    barFillClass: 'bg-indigo-600 dark:bg-indigo-500',
    secondaryBarFillClass: 'bg-[#0f295c] dark:bg-sky-400',
    primaryButtonClass: 'bg-indigo-600 hover:bg-indigo-700 dark:hover:bg-indigo-500 text-white',
    dividerAccentClass: 'bg-indigo-600 dark:bg-indigo-500',
  },
  divisions: {
    id: 'divisions',
    accentHex: '#e11d48',
    softBgHex: '#fff1f2',
    headerSurfaceClass:
      'bg-gradient-to-r from-rose-100/70 via-rose-50/60 to-white/75 backdrop-blur-md dark:from-rose-950/45 dark:via-slate-900/80 dark:to-slate-900/70',
    headerBorderClass: 'border-white/75 dark:border-rose-500/25',
    topBarBorderClass: 'border-b-2 border-rose-600/80 dark:border-rose-500/75',
    eyebrowTextClass: 'text-rose-700 dark:text-rose-300',
    iconBoxClass: 'bg-rose-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-rose-600 text-white',
    sidebarActiveClass:
      'bg-rose-50/90 text-rose-950 ring-1 ring-rose-200 font-semibold dark:bg-rose-500/20 dark:text-rose-100 dark:ring-rose-400/35',
    sidebarHoverClass:
      'hover:bg-rose-50/60 hover:text-rose-900 dark:hover:bg-slate-800/70 dark:hover:text-rose-200',
    cardAccentHoverClass:
      'hover:border-rose-300 dark:hover:border-rose-500/50 hover:shadow-sm',
    barFillClass: 'bg-rose-600 dark:bg-rose-500',
    secondaryBarFillClass: 'bg-[#0f295c] dark:bg-sky-400',
    primaryButtonClass: 'bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white',
    dividerAccentClass: 'bg-rose-600 dark:bg-rose-500',
  },
  reporting: {
    id: 'reporting',
    accentHex: '#0284c7',
    softBgHex: '#f0f9ff',
    headerSurfaceClass:
      'bg-gradient-to-r from-sky-100/75 via-sky-50/65 to-white/75 backdrop-blur-md dark:from-sky-950/50 dark:via-slate-900/80 dark:to-slate-900/70',
    headerBorderClass: 'border-white/75 dark:border-sky-500/25',
    topBarBorderClass: 'border-b-2 border-sky-600/80 dark:border-sky-400/75',
    eyebrowTextClass: 'text-sky-700 dark:text-sky-300',
    iconBoxClass: 'bg-sky-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-sky-600 text-white',
    sidebarActiveClass:
      'bg-sky-50/90 text-sky-950 ring-1 ring-sky-200 font-semibold dark:bg-sky-500/20 dark:text-sky-100 dark:ring-sky-400/35',
    sidebarHoverClass:
      'hover:bg-sky-50/60 hover:text-sky-900 dark:hover:bg-slate-800/70 dark:hover:text-sky-200',
    cardAccentHoverClass:
      'hover:border-sky-300 dark:hover:border-sky-500/50 hover:shadow-sm',
    barFillClass: 'bg-sky-600 dark:bg-sky-500',
    secondaryBarFillClass: 'bg-[#0f295c] dark:bg-sky-400',
    primaryButtonClass: 'bg-sky-600 hover:bg-sky-700 dark:hover:bg-sky-500 text-white',
    dividerAccentClass: 'bg-sky-600 dark:bg-sky-500',
  },
  settings: {
    id: 'settings',
    accentHex: '#334155',
    softBgHex: '#f1f5f9',
    headerSurfaceClass:
      'bg-gradient-to-r from-slate-200/75 via-slate-100/70 to-white/75 backdrop-blur-md dark:from-slate-800/75 dark:via-slate-900/80 dark:to-slate-900/70',
    headerBorderClass: 'border-white/75 dark:border-slate-700/60',
    topBarBorderClass: 'border-b-2 border-slate-600/80 dark:border-slate-500/75',
    eyebrowTextClass: 'text-slate-700 dark:text-slate-300',
    iconBoxClass: 'bg-slate-700 dark:bg-slate-600 text-white shadow-xs',
    codeBadgeActiveClass: 'bg-slate-700 dark:bg-slate-600 text-white',
    sidebarActiveClass:
      'bg-slate-100/90 text-slate-900 ring-1 ring-slate-300 font-semibold dark:bg-slate-700/60 dark:text-slate-100 dark:ring-slate-500/50',
    sidebarHoverClass:
      'hover:bg-slate-100/80 hover:text-slate-900 dark:hover:bg-slate-800/70 dark:hover:text-slate-100',
    cardAccentHoverClass:
      'hover:border-slate-400 dark:hover:border-slate-500 hover:shadow-sm',
    barFillClass: 'bg-slate-700 dark:bg-slate-400',
    secondaryBarFillClass: 'bg-blue-600 dark:bg-blue-500',
    primaryButtonClass: 'bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white',
    dividerAccentClass: 'bg-slate-600 dark:bg-slate-400',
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
    headerBgClass: 'bg-[#0f295c] dark:bg-[#133270]',
    barFillClass: 'bg-[#0f295c] dark:bg-blue-500',
    softTintClass: 'bg-blue-50/70 border-blue-200 dark:bg-blue-950/35 dark:border-blue-500/30',
    iconColorClass: 'text-[#0f295c] dark:text-blue-400',
    sidebarActiveClass:
      'bg-blue-50/90 text-[#0f295c] ring-1 ring-blue-200 font-semibold dark:bg-blue-500/20 dark:text-blue-100 dark:ring-blue-400/35',
    ringClass: 'ring-blue-200 dark:ring-blue-500/30',
  },
  'team-leader': {
    id: 'team-leader',
    headerBgClass: 'bg-blue-700 dark:bg-blue-800',
    barFillClass: 'bg-blue-600 dark:bg-sky-500',
    softTintClass: 'bg-sky-50/70 border-sky-200 dark:bg-sky-950/35 dark:border-sky-500/30',
    iconColorClass: 'text-blue-600 dark:text-sky-400',
    sidebarActiveClass:
      'bg-sky-50/90 text-blue-900 ring-1 ring-sky-200 font-semibold dark:bg-sky-500/20 dark:text-sky-100 dark:ring-sky-400/35',
    ringClass: 'ring-sky-200 dark:ring-sky-500/30',
  },
  support: {
    id: 'support',
    headerBgClass: 'bg-teal-700 dark:bg-teal-800',
    barFillClass: 'bg-teal-600 dark:bg-teal-500',
    softTintClass: 'bg-teal-50/70 border-teal-200 dark:bg-teal-950/35 dark:border-teal-500/30',
    iconColorClass: 'text-teal-600 dark:text-teal-400',
    sidebarActiveClass:
      'bg-teal-50/90 text-teal-900 ring-1 ring-teal-200 font-semibold dark:bg-teal-500/20 dark:text-teal-100 dark:ring-teal-400/35',
    ringClass: 'ring-teal-200 dark:ring-teal-500/30',
  },
  qad: {
    id: 'qad',
    headerBgClass: 'bg-indigo-700 dark:bg-indigo-800',
    barFillClass: 'bg-indigo-600 dark:bg-indigo-500',
    softTintClass: 'bg-indigo-50/70 border-indigo-200 dark:bg-indigo-950/35 dark:border-indigo-500/30',
    iconColorClass: 'text-indigo-600 dark:text-indigo-400',
    sidebarActiveClass:
      'bg-indigo-50/90 text-indigo-900 ring-1 ring-indigo-200 font-semibold dark:bg-indigo-500/20 dark:text-indigo-100 dark:ring-indigo-400/35',
    ringClass: 'ring-indigo-200 dark:ring-indigo-500/30',
  },
};
