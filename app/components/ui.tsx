import { Ionicons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';
import { ComponentProps, ReactNode, useEffect, useState } from 'react';
import {
  ActivityIndicator, Image, Pressable, PressableStateCallbackType, StyleProp, StyleSheet, Text, TextInput,
  TextInputProps, TextStyle, View, ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, useTheme } from '../lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Área mínima de toque: 48 dp (Material) ≥ 44 pt (Apple) ≥ 24 px (WCAG 2.5.8 AA) */
export const MIN_TOUCH = 48;

/** Anillo de foco visible al navegar con teclado (web) — WCAG 2.4.7 / 2.4.11 */
export const focusRing = (colors: Colors, state: PressableStateCallbackType): ViewStyle =>
  (state as PressableStateCallbackType & { focused?: boolean }).focused
    ? { outlineColor: colors.focus, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 2 } as ViewStyle
    : {};

// ---------- Texto ----------
export function T({ children, style, variant = 'body', numberOfLines, muted, decorative, header }: {
  children: ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number; muted?: boolean;
  variant?: 'title' | 'h2' | 'h3' | 'body' | 'small' | 'label';
  /** Emojis o íconos que repiten información: el lector de pantalla los saltea */
  decorative?: boolean;
  /** Marca el texto como encabezado para navegar por títulos con TalkBack/VoiceOver */
  header?: boolean;
}) {
  const { colors } = useTheme();
  const v = {
    title: { fontSize: 26, fontWeight: '800' as const, letterSpacing: -0.5 },
    h2: { fontSize: 20, fontWeight: '700' as const },
    h3: { fontSize: 16, fontWeight: '700' as const },
    body: { fontSize: 15, lineHeight: 21 },
    small: { fontSize: 13, lineHeight: 18 },
    label: { fontSize: 13, fontWeight: '600' as const },
  }[variant];
  const isHeading = header ?? (variant === 'title' || variant === 'h2');
  return (
    <Text
      numberOfLines={numberOfLines}
      maxFontSizeMultiplier={2}
      accessibilityRole={isHeading ? 'header' : undefined}
      accessibilityElementsHidden={decorative}
      importantForAccessibility={decorative ? 'no-hide-descendants' : undefined}
      style={[{ color: muted ? colors.muted : colors.text }, v, style]}
    >
      {children}
    </Text>
  );
}

// ---------- Botón ----------
export function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style, small, hint }: {
  title: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean; disabled?: boolean; icon?: IconName; style?: StyleProp<ViewStyle>; small?: boolean; hint?: string;
}) {
  const { colors } = useTheme();
  const bg = { primary: colors.primary, secondary: colors.cardAlt, danger: colors.dangerSoft, ghost: 'transparent' }[variant];
  const fg = { primary: colors.onPrimary, secondary: colors.text, danger: colors.danger, ghost: colors.primary }[variant];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      onPress={onPress}
      disabled={off}
      style={(state) => [
        styles.btn,
        small && { paddingVertical: 8, paddingHorizontal: 12, minHeight: 44 },
        { backgroundColor: bg, opacity: off ? 0.55 : state.pressed ? 0.8 : 1 },
        variant === 'secondary' && { borderWidth: 1, borderColor: colors.borderStrong },
        variant === 'primary' && { boxShadow: colors.elev[1] } as ViewStyle,
        focusRing(colors, state),
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : (
        <>
          {icon && <Ionicons name={icon} size={small ? 16 : 18} color={fg} />}
          {title ? <Text maxFontSizeMultiplier={1.6} style={{ color: fg, fontWeight: '700', fontSize: small ? 14 : 15 }}>{title}</Text> : null}
        </>
      )}
    </Pressable>
  );
}

export function IconButton({ icon, onPress, color, size = 22, label }: {
  icon: IconName; onPress: () => void; color?: string; size?: number; label: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={(state) => [{
        minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: 12,
        opacity: state.pressed ? 0.6 : 1,
      }, focusRing(colors, state)]}
    >
      <Ionicons name={icon} size={size} color={color ?? colors.text} />
    </Pressable>
  );
}

// ---------- Campo de texto ----------
export function Field({ label, error, hint, secure, style, ...props }: TextInputProps & {
  label?: string; error?: string | null; hint?: string; secure?: boolean;
}) {
  const { colors } = useTheme();
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  return (
    <View style={[{ gap: 6 }, style as StyleProp<ViewStyle>]}>
      {label && <T variant="label" decorative>{label}</T>}
      <View style={[styles.inputWrap, {
        backgroundColor: colors.card,
        borderColor: error ? colors.danger : focused ? colors.primary : colors.borderStrong,
        borderWidth: error || focused ? 2 : 1,
      }]}>
        <TextInput
          {...props}
          placeholderTextColor={colors.muted}
          secureTextEntry={secure && hidden}
          accessibilityLabel={label ?? props.placeholder}
          accessibilityHint={error ? `Error: ${error}` : hint}
          maxFontSizeMultiplier={1.8}
          onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
          style={[styles.input, { color: colors.text }, props.multiline && { minHeight: 80, textAlignVertical: 'top' }]}
        />
        {secure && (
          <IconButton label={hidden ? 'Mostrar contraseña' : 'Ocultar contraseña'} icon={hidden ? 'eye-outline' : 'eye-off-outline'}
            color={colors.muted} size={20} onPress={() => setHidden(!hidden)} />
        )}
      </View>
      {error ? (
        <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
          <Ionicons name="alert-circle" size={15} color={colors.danger} />
          <T variant="small" style={{ color: colors.danger, flex: 1 }}>{error}</T>
        </View>
      ) : hint ? <T variant="small" muted>{hint}</T> : null}
    </View>
  );
}

// ---------- Contenedores ----------
export function Card({ children, style, onPress, label }: {
  children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string;
}) {
  const { colors } = useTheme();
  const base = [styles.card, { backgroundColor: colors.card, borderColor: colors.border, boxShadow: colors.elev[1] } as ViewStyle, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={(state) => [base, { opacity: state.pressed ? 0.85 : 1 }, focusRing(colors, state)]}>
      {children}
    </Pressable>
  );
}

export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress?: () => void; icon?: IconName }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active, disabled: !onPress }}
      onPress={onPress}
      disabled={!onPress}
      style={(state) => [styles.chip, {
        backgroundColor: active ? colors.primary : colors.cardAlt,
        borderColor: active ? colors.primary : colors.borderStrong,
      }, focusRing(colors, state)]}
    >
      {/* El estado "seleccionado" no depende sólo del color: suma un tilde (WCAG 1.4.1) */}
      {active ? <Ionicons name="checkmark" size={15} color={colors.onPrimary} /> : icon ? <Ionicons name={icon} size={14} color={colors.text} /> : null}
      <Text maxFontSizeMultiplier={1.6} style={{ color: active ? colors.onPrimary : colors.text, fontWeight: '600', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export function Badge({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'muted' | 'danger' }) {
  const { colors } = useTheme();
  const bg = tone === 'primary' ? colors.primarySoft : tone === 'danger' ? colors.dangerSoft : colors.cardAlt;
  const fg = tone === 'primary' ? colors.primary : tone === 'danger' ? colors.danger : colors.muted;
  return (
    <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4, alignSelf: 'flex-start' }}>
      <Text maxFontSizeMultiplier={1.6} style={{ color: fg, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

export function Avatar({ url, name, size = 40 }: { url?: string | null; name?: string | null; size?: number }) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  const initial = (name ?? '?').trim().charAt(0).toUpperCase() || '?';
  const label = name ? `Foto de perfil de ${name}` : 'Foto de perfil';
  if (url && !failed) {
    return <Image accessibilityLabel={label} accessibilityRole="image" source={{ uri: url }} onError={() => setFailed(true)}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.cardAlt }} />;
  }
  return (
    <View accessibilityLabel={label} accessibilityRole="image"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
      <Text maxFontSizeMultiplier={1} style={{ color: colors.primary, fontWeight: '800', fontSize: size * 0.42 }}>{initial}</Text>
    </View>
  );
}

// ---------- Estrellas ----------
export function Stars({ value, size = 16, onChange }: { value: number; size?: number; onChange?: (v: number) => void }) {
  const { colors } = useTheme();
  const rounded = Math.round(value * 10) / 10;
  return (
    <View
      style={{ flexDirection: 'row', gap: onChange ? 2 : 2 }}
      accessible={!onChange}
      accessibilityRole={onChange ? 'radiogroup' : 'image'}
      accessibilityLabel={onChange ? 'Elegí una valoración de 1 a 5 estrellas' : `Valoración ${rounded} de 5`}
    >
      {[1, 2, 3, 4, 5].map((i) => {
        const name: IconName = value >= i ? 'star' : value >= i - 0.5 ? 'star-half' : 'star-outline';
        const icon = <Ionicons name={name} size={size} color={colors.star} />;
        return onChange ? (
          <Pressable key={i} accessibilityRole="radio" accessibilityState={{ checked: Math.round(value) === i }}
            accessibilityLabel={`${i} estrella${i === 1 ? '' : 's'}`} onPress={() => onChange(i)}
            style={(state) => [{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: 12 }, focusRing(colors, state)]}>
            {icon}
          </Pressable>
        ) : <View key={i}>{icon}</View>;
      })}
    </View>
  );
}

// ---------- Estados ----------
export function Loading({ label }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.center, { backgroundColor: colors.bg }]} accessibilityRole="progressbar" accessibilityLabel={label ?? 'Cargando'}
      accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.primary} />
      {label && <T muted style={{ marginTop: 12 }}>{label}</T>}
    </View>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.center, { backgroundColor: colors.bg, padding: 24 }]} accessibilityLiveRegion="assertive">
      <Ionicons name="cloud-offline-outline" size={48} color={colors.muted} />
      <T style={{ textAlign: 'center', marginVertical: 12 }}>{message}</T>
      {onRetry && <Button title="Reintentar" icon="refresh" onPress={onRetry} />}
    </View>
  );
}

export function Empty({ icon = 'radio-outline', title, subtitle, action }: {
  icon?: IconName; title: string; subtitle?: string; action?: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', padding: 32, gap: 8 }}>
      <Ionicons name={icon} size={44} color={colors.muted} />
      <T variant="h3" style={{ textAlign: 'center' }}>{title}</T>
      {subtitle && <T muted style={{ textAlign: 'center' }}>{subtitle}</T>}
      {action}
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
      <T variant="h2">{title}</T>
      {action && (
        <Pressable accessibilityRole="link" accessibilityLabel={`${action}: ${title}`} onPress={onAction}
          style={(state) => [{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: 6, borderRadius: 8 }, focusRing(colors, state)]}>
          <Text style={{ color: colors.primary, fontWeight: '700', textDecorationLine: 'underline' }}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

/** Banner global cuando el teléfono no tiene internet (se anuncia al lector de pantalla) */
export function OfflineBanner() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [offline, setOffline] = useState(false);
  useEffect(() => NetInfo.addEventListener((s) => setOffline(s.isConnected === false)), []);
  if (!offline) return null;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="assertive"
      style={{ backgroundColor: colors.danger, paddingTop: insets.top + 4, paddingBottom: 6, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
      <Ionicons name="cloud-offline" size={15} color="#fff" />
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Sin conexión a internet</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  btn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingVertical: 13, paddingHorizontal: 18, borderRadius: 14, minHeight: MIN_TOUCH },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, minHeight: MIN_TOUCH },
  input: { flex: 1, paddingVertical: 11, fontSize: 16 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, minHeight: 44 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  screen: { padding: 16, gap: 14, paddingBottom: 40 },
});
