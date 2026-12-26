import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Badge, Button, Card, ErrorState, LoadingState } from '../../components/ui'
import { useAsync } from '../../hooks/useAsync'
import { fetchBerry } from '../../services/berryApi'
import { isInBag, useBerryStore } from '../../store/berryStore'
import { colors, flavorColors } from '../../theme/colors'
import {
  berryLabel,
  dominantFlavor,
  firmnessLabel,
  flavorEmoji,
  flavorLabel,
  flavorRatio,
  formatGrowth,
  formatSize,
  spriteUrl,
  toFavorite,
  typeLabel,
} from '../../utils/berries'

export default function BerryDetailScreen() {
  const router = useRouter()
  const params = useLocalSearchParams<{ name: string }>()
  const name = Array.isArray(params.name) ? params.name[0] : params.name
  const { data: berry, loading, error, reload } = useAsync(() => fetchBerry(name ?? ''), [name])
  const bag = useBerryStore((s) => s.bag)
  const toggleBag = useBerryStore((s) => s.toggleBag)

  if (loading) {
    return (
      <View style={styles.screen}>
        <LoadingState label="Carregando berry…" />
      </View>
    )
  }

  if (error || !berry) {
    return (
      <View style={styles.screen}>
        <ErrorState message={error ?? 'Berry não encontrada.'} onRetry={reload} />
        <Button label="Voltar para as berries" variant="ghost" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.backButton} />
      </View>
    )
  }

  const label = berryLabel(berry.name)
  const inBag = isInBag(bag, berry.id)
  const dominant = dominantFlavor(berry.flavors)
  const sprite = spriteUrl(berry.item)
  const stats: { label: string; value: string }[] = [
    { label: 'Crescimento por estágio', value: formatGrowth(berry.growthTime) },
    { label: 'Colheita máxima', value: `${berry.maxHarvest} berries` },
    { label: 'Tamanho', value: formatSize(berry.size) },
    { label: 'Maciez', value: String(berry.smoothness) },
    { label: 'Secura do solo', value: String(berry.soilDryness) },
    { label: 'Poder do Presente Natural', value: String(berry.naturalGiftPower) },
  ]

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: label }} />
      <View style={[styles.hero, dominant ? { backgroundColor: flavorColors[dominant] + '22' } : null]}>
        {sprite ? <Image source={{ uri: sprite }} style={styles.image} resizeMode="contain" accessibilityLabel={`Imagem da berry ${label}`} /> : <Text style={styles.placeholder}>🍒</Text>}
        <Text style={styles.id}>#{String(berry.id).padStart(2, '0')}</Text>
        <Text style={styles.title}>{label}</Text>
        <View style={styles.badges}>
          <Badge label={`Firmeza: ${firmnessLabel(berry.firmness)}`} tone="success" />
          {dominant ? <Badge label={`${flavorEmoji(dominant)} Predominante: ${flavorLabel(dominant)}`} tone="accent" /> : null}
          {berry.naturalGiftType ? <Badge label={`Tipo ${typeLabel(berry.naturalGiftType)}`} tone="muted" /> : null}
        </View>
      </View>

      <Button
        label={inBag ? '🎒 Na bolsa · remover' : '➕ Guardar na bolsa'}
        variant={inBag ? 'secondary' : 'primary'}
        onPress={() => toggleBag(toFavorite(berry))}
        accessibilityLabel={inBag ? `Remover ${label} da bolsa` : `Adicionar ${label} à bolsa`}
      />

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Sabores</Text>
        {berry.flavors.length === 0 ? <Text style={styles.muted}>Sem informações de sabor.</Text> : null}
        {berry.flavors.map((f) => {
          const ratio = flavorRatio(f.potency, berry.flavors)
          return (
            <View
              key={f.name}
              style={styles.flavorRow}
              accessible
              accessibilityLabel={`Sabor ${flavorLabel(f.name)}: potência ${f.potency}`}
            >
              <Text style={styles.flavorName}>
                {flavorEmoji(f.name)} {flavorLabel(f.name)}
              </Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${ratio * 100}%`, backgroundColor: flavorColors[f.name] ?? colors.primary }]} />
              </View>
              <Text style={[styles.potency, f.potency === 0 && styles.muted]}>{f.potency}</Text>
            </View>
          )
        })}
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Cultivo e atributos</Text>
        <View style={styles.stats}>
          {stats.map((s) => (
            <View key={s.label} style={styles.stat}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </Card>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  backButton: { alignSelf: 'center' },
  hero: { alignItems: 'center', gap: 8, backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 20 },
  image: { width: 110, height: 110 },
  placeholder: { fontSize: 64 },
  id: { color: colors.textMuted, fontSize: 13, fontWeight: '700' },
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  section: { gap: 12 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  muted: { color: colors.textMuted },
  flavorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flavorName: { color: colors.text, fontSize: 14, fontWeight: '600', width: 96 },
  track: { flex: 1, height: 10, borderRadius: 999, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 999 },
  potency: { color: colors.text, fontSize: 14, fontWeight: '800', width: 28, textAlign: 'right' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { width: '47%', backgroundColor: colors.surfaceAlt, borderRadius: 14, padding: 12, gap: 4 },
  statValue: { color: colors.primary, fontSize: 18, fontWeight: '900' },
  statLabel: { color: colors.textMuted, fontSize: 12 },
})
