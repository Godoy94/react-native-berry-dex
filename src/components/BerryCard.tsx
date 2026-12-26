import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, flavorColors } from '../theme/colors'
import type { Berry } from '../types'
import { activeFlavors, berryLabel, dominantFlavor, firmnessLabel, flavorEmoji, flavorLabel, formatGrowth, spriteUrl } from '../utils/berries'
import { Badge } from './ui'

interface Props {
  berry: Berry
  inBag: boolean
  onPress: () => void
  onToggleBag: () => void
}

export function BerryCard({ berry, inBag, onPress, onToggleBag }: Props) {
  const label = berryLabel(berry.name)
  const dominant = dominantFlavor(berry.flavors)
  const flavors = activeFlavors(berry.flavors)
  const sprite = spriteUrl(berry.item)
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver berry ${label}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <View style={[styles.imageBox, dominant ? { backgroundColor: flavorColors[dominant] + '22' } : null]}>
        {sprite ? <Image source={{ uri: sprite }} style={styles.image} resizeMode="contain" accessibilityIgnoresInvertColors /> : <Text style={styles.placeholder}>🍒</Text>}
        <View style={styles.idPill}>
          <Text style={styles.idText}>#{String(berry.id).padStart(2, '0')}</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {label}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {firmnessLabel(berry.firmness)} · ⏱ {formatGrowth(berry.growthTime)}
        </Text>
        <View style={styles.badges}>
          {flavors.length > 0 ? (
            flavors.slice(0, 2).map((f) => <Badge key={f.name} label={`${flavorEmoji(f.name)} ${flavorLabel(f.name)}`} tone="muted" />)
          ) : (
            <Badge label="Sem sabor" tone="muted" />
          )}
        </View>
      </View>
      <Pressable
        onPress={onToggleBag}
        accessibilityRole="button"
        accessibilityLabel={inBag ? `Remover ${label} da bolsa` : `Adicionar ${label} à bolsa`}
        accessibilityState={{ selected: inBag }}
        hitSlop={8}
        style={[styles.bag, inBag && styles.bagActive]}
      >
        <Text style={styles.bagText}>{inBag ? '🎒' : '➕'}</Text>
      </Pressable>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  imageBox: { height: 110, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  image: { width: 72, height: 72 },
  placeholder: { fontSize: 40 },
  idPill: { position: 'absolute', left: 8, bottom: 8, backgroundColor: 'rgba(11,26,18,0.85)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  idText: { color: colors.text, fontSize: 11, fontWeight: '700' },
  body: { padding: 12, gap: 6 },
  name: { color: colors.text, fontSize: 16, fontWeight: '800' },
  meta: { color: colors.textMuted, fontSize: 12 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  bag: { position: 'absolute', right: 8, top: 8, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(11,26,18,0.8)', alignItems: 'center', justifyContent: 'center' },
  bagActive: { backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.primary },
  bagText: { fontSize: 16 },
})
