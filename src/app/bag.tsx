import { useRouter } from 'expo-router'
import { useState } from 'react'
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { Button, MessageState } from '../components/ui'
import { useBerryStore } from '../store/berryStore'
import { colors } from '../theme/colors'
import { berryLabel, firmnessLabel, flavorEmoji, flavorLabel, formatGrowth, pluralize, spriteUrl } from '../utils/berries'

export default function BagScreen() {
  const router = useRouter()
  const bag = useBerryStore((s) => s.bag)
  const removeFromBag = useBerryStore((s) => s.removeFromBag)
  const clearBag = useBerryStore((s) => s.clearBag)
  const [confirmClear, setConfirmClear] = useState(false)

  const avgGrowth = bag.length > 0 ? bag.reduce((sum, b) => sum + b.growthTime, 0) / bag.length : 0

  return (
    <View style={styles.screen}>
      <FlatList
        data={bag}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="bag" />
            <Text style={styles.title}>Bolsa de berries</Text>
            <Text style={styles.hint}>
              {bag.length > 0
                ? `${pluralize(bag.length, 'berry guardada', 'berries guardadas')} neste aparelho · crescimento médio de ${avgGrowth.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} h`
                : 'Guardadas neste aparelho, mesmo sem internet.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const label = berryLabel(item.name)
          const sprite = spriteUrl(item.item)
          return (
            <Pressable
              onPress={() => router.push({ pathname: '/berry/[name]', params: { name: item.name } })}
              accessibilityRole="button"
              accessibilityLabel={`Ver berry ${label}`}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.thumb}>{sprite ? <Image source={{ uri: sprite }} style={styles.image} resizeMode="contain" /> : <Text style={styles.emoji}>🍒</Text>}</View>
              <View style={styles.body}>
                <Text style={styles.name} numberOfLines={1}>
                  {label}
                </Text>
                <Text style={styles.subtitle}>
                  {item.dominantFlavor ? `${flavorEmoji(item.dominantFlavor)} ${flavorLabel(item.dominantFlavor)} · ` : ''}
                  {firmnessLabel(item.firmness)} · ⏱ {formatGrowth(item.growthTime)}
                </Text>
              </View>
              <Pressable
                onPress={() => removeFromBag(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`Remover ${label} da bolsa`}
                hitSlop={8}
                style={styles.remove}
              >
                <Text style={styles.removeText}>✕</Text>
              </Pressable>
            </Pressable>
          )
        }}
        ListEmptyComponent={
          <MessageState emoji="🎒" title="Sua bolsa está vazia" hint="Toque no ➕ de uma berry para guardá-la aqui." actionLabel="Ver berries" onAction={() => router.replace('/')} />
        }
        ListFooterComponent={
          bag.length > 0 ? (
            <View style={styles.footer}>
              {confirmClear ? (
                <>
                  <Text style={styles.hint}>Esvaziar a bolsa inteira?</Text>
                  <View style={styles.confirmRow}>
                    <Button
                      label="Sim, esvaziar"
                      onPress={() => {
                        clearBag()
                        setConfirmClear(false)
                      }}
                      style={styles.confirmButton}
                    />
                    <Button label="Cancelar" variant="secondary" onPress={() => setConfirmClear(false)} style={styles.confirmButton} />
                  </View>
                </>
              ) : (
                <Button label="Esvaziar bolsa" variant="ghost" onPress={() => setConfirmClear(true)} />
              )}
            </View>
          ) : undefined
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 10, paddingBottom: 40 },
  header: { gap: 8, marginBottom: 6 },
  title: { color: colors.text, fontSize: 24, fontWeight: '900' },
  hint: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 10 },
  thumb: { width: 56, height: 56, borderRadius: 14, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  image: { width: 42, height: 42 },
  emoji: { fontSize: 26 },
  body: { flex: 1, gap: 4 },
  name: { color: colors.text, fontSize: 16, fontWeight: '800' },
  subtitle: { color: colors.textMuted, fontSize: 12 },
  remove: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceAlt },
  removeText: { color: colors.textMuted, fontSize: 14, fontWeight: '700' },
  footer: { marginTop: 12, gap: 10, alignItems: 'center' },
  confirmRow: { flexDirection: 'row', gap: 10 },
  confirmButton: { flex: 1 },
})
