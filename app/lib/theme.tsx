import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

export type ThemeMode = 'system' | 'light' | 'dark';

/*
 * Paleta v2 (rediseño accesible). Todos los pares texto/fondo cumplen WCAG 2.2 AA (≥ 4,5:1)
 * y los bordes de controles y gráficos con significado cumplen ≥ 3:1 (criterio 1.4.11).
 * v1 → v2 en el tema claro: primary #0891B2 → #0E7490 (texto blanco 3,68 → 5,36:1),
 * danger #DC2626 → #B91C1C, star #F59E0B → #B45309, success #16A34A → #15803D.
 */
const light = {
  bg: '#F3F6F9',
  card: '#FFFFFF',
  cardAlt: '#E8EEF4',
  text: '#0E1A26',
  muted: '#5B6B7B',
  border: '#D5DEE7',        // divisores decorativos
  borderStrong: '#7B8A99',  // bordes de controles (campos, chips): 3,5:1
  primary: '#0E7490',
  primarySoft: '#CFF3FA',
  onPrimary: '#FFFFFF',
  focus: '#7C3AED',         // anillo de foco (teclado): distinto del color de marca
  danger: '#B91C1C',
  dangerSoft: '#FDE2E2',
  success: '#15803D',
  successSoft: '#DCFCE7',
  star: '#B45309',
  overlay: 'rgba(0,0,0,0.35)',
  cat: { ofensivo: '#DC2626', defensivo: '#2563EB', apoyo: '#15803D', logistica: '#A16207' },
  // Elevación (Spatial UI): sombra más grande = más cerca del usuario
  elev: {
    1: '0px 1px 2px rgba(14,26,38,0.08), 0px 1px 3px rgba(14,26,38,0.10)',
    2: '0px 4px 10px rgba(14,26,38,0.10), 0px 2px 4px rgba(14,26,38,0.08)',
    3: '0px 12px 28px rgba(14,26,38,0.16), 0px 4px 10px rgba(14,26,38,0.10)',
  },
};

const dark: typeof light = {
  bg: '#0A0F14',
  card: '#121A22',
  cardAlt: '#1A2530',
  text: '#E6EEF5',
  muted: '#8A9AAA',
  border: '#243240',
  borderStrong: '#5E7387',
  primary: '#22D3EE',
  primarySoft: '#0E3A46',
  onPrimary: '#04141A',
  focus: '#C4B5FD',
  danger: '#F87171',
  dangerSoft: '#3B1717',
  success: '#4ADE80',
  successSoft: '#123222',
  star: '#FBBF24',
  overlay: 'rgba(0,0,0,0.6)',
  cat: { ofensivo: '#F87171', defensivo: '#60A5FA', apoyo: '#4ADE80', logistica: '#FACC15' },
  // En oscuro la sombra casi no se ve: la elevación se marca también con superficies más claras
  elev: {
    1: '0px 1px 2px rgba(0,0,0,0.5)',
    2: '0px 4px 12px rgba(0,0,0,0.55)',
    3: '0px 14px 32px rgba(0,0,0,0.65)',
  },
};

export type Colors = typeof light;

type ThemeCtx = { colors: Colors; isDark: boolean; mode: ThemeMode; setMode: (m: ThemeMode) => void };
const Ctx = createContext<ThemeCtx>({ colors: light, isDark: false, mode: 'system', setMode: () => {} });
const KEY = 'omega.theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => { if (v === 'light' || v === 'dark' || v === 'system') setModeState(v); })
      .catch(() => {});
  }, []);

  const setMode = (m: ThemeMode) => {
    setModeState(m);
    AsyncStorage.setItem(KEY, m).catch(() => {});
  };

  const isDark = mode === 'dark' || (mode === 'system' && system === 'dark');
  const value = useMemo(() => ({ colors: isDark ? dark : light, isDark, mode, setMode }), [isDark, mode]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
