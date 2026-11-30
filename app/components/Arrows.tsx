import { Ionicons } from '@expo/vector-icons';
import { Pressable, View, ViewStyle } from 'react-native';
import { Dir } from '../lib/game';
import { useTheme } from '../lib/theme';
import { focusRing, IconName } from './ui';

export const DIR_ICON: Record<Dir, IconName> = {
  U: 'arrow-up', D: 'arrow-down', L: 'arrow-back', R: 'arrow-forward',
};
export const DIR_LABEL: Record<Dir, string> = { U: 'Arriba', D: 'Abajo', L: 'Izquierda', R: 'Derecha' };
export const codeToWords = (code: string) => code.split('').map((c) => DIR_LABEL[c as Dir].toLowerCase()).join(', ');

type KeyState = 'pending' | 'done' | 'next' | 'error';

/**
 * Una tecla de flecha. El estado no depende sólo del color (WCAG 1.4.1):
 * hecha = fondo verde + tilde; siguiente = borde grueso; error = rojo + cruz.
 */
export function ArrowKey({ dir, state = 'pending', size = 28 }: { dir: Dir; state?: KeyState; size?: number }) {
  const { colors } = useTheme();
  const bg = { pending: colors.cardAlt, done: colors.success, next: colors.primarySoft, error: colors.dangerSoft }[state];
  const fg = { pending: colors.text, done: '#FFFFFF', next: colors.primary, error: colors.danger }[state];
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{
      width: size + 14, height: size + 14, borderRadius: 10, backgroundColor: bg, alignItems: 'center', justifyContent: 'center',
      borderWidth: state === 'next' ? 3 : 1, borderColor: state === 'next' ? colors.primary : colors.borderStrong,
    }}>
      <Ionicons name={DIR_ICON[dir]} size={size} color={fg} />
      {state === 'error' && (
        <View style={{ position: 'absolute', right: -4, top: -4, backgroundColor: colors.card, borderRadius: 8 }}>
          <Ionicons name="close-circle" size={14} color={colors.danger} />
        </View>
      )}
      {state === 'done' && (
        <View style={{ position: 'absolute', right: -4, top: -4, backgroundColor: colors.card, borderRadius: 8 }}>
          <Ionicons name="checkmark-circle" size={14} color={colors.success} />
        </View>
      )}
    </View>
  );
}

/** Muestra un código de flechas. progress = cuántas ya se ingresaron. */
export function CodeView({ code, progress = 0, error, size = 20, gap = 6 }: {
  code: string; progress?: number; error?: boolean; size?: number; gap?: number;
}) {
  return (
    <View
      accessible
      accessibilityLabel={`Código de ${code.length} flechas: ${codeToWords(code)}.${progress ? ` Ingresaste ${progress} de ${code.length}.` : ''}`}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap, justifyContent: 'center' }}
    >
      {code.split('').map((c, i) => (
        <ArrowKey key={i} dir={c as Dir} size={size}
          state={error ? 'error' : i < progress ? 'done' : i === progress && progress > 0 ? 'next' : 'pending'} />
      ))}
    </View>
  );
}

/**
 * Pad direccional táctil con aspecto de tecla física (profundidad):
 * borde inferior grueso = "espesor" de la tecla; al presionar baja 4 px y pierde la sombra.
 * Tamaño por defecto 80 dp, muy por encima del mínimo de 48 dp.
 */
export function DPad({ onPress, size = 80, disabled }: { onPress: (d: Dir) => void; size?: number; disabled?: boolean }) {
  const { colors } = useTheme();
  const btn = (d: Dir) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={DIR_LABEL[d]}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPressIn={() => onPress(d)}
      style={(state) => [{
        width: size, height: size, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
        backgroundColor: state.pressed ? colors.primary : colors.card,
        borderWidth: 2, borderBottomWidth: state.pressed ? 2 : 6,
        borderColor: state.pressed ? colors.primary : colors.borderStrong,
        opacity: disabled ? 0.4 : 1,
        transform: [{ translateY: state.pressed ? 4 : 0 }],
        boxShadow: state.pressed ? 'none' : colors.elev[2],
      } as ViewStyle, focusRing(colors, state)]}
    >
      {({ pressed }) => <Ionicons name={DIR_ICON[d]} size={size * 0.48} color={pressed ? colors.onPrimary : colors.text} />}
    </Pressable>
  );
  return (
    <View style={{ alignItems: 'center', gap: 8 }} accessibilityLabel="Pad de flechas">
      {btn('U')}
      <View style={{ flexDirection: 'row', gap: size + 12 }}>
        {btn('L')}
        {btn('R')}
      </View>
      {btn('D')}
    </View>
  );
}
