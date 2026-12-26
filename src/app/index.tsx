import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native'
import { BerryCard } from '../components/BerryCard'
import { NavTabs } from '../components/NavTabs'
import { SearchBar } from '../components/SearchBar'
import { Chip, ErrorState, LoadingState, MessageState } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { fetchBerries } from '../services/berryApi'
import { isInBag, useBerryStore } from '../store/berryStore'
import { colors } from '../theme/colors'
import {
  FLAVORS,
  filterBerries,
  firmnessLabel,
  flavorEmoji,
  flavorLabel,
  hasActiveFilters,
  listFirmnesses,
  pluralize,
  toFavorite,
} from '../utils/berries'

export default function BerriesScreen() {
  const router = useRouter()
  const bag = useBerryStore((s) => s.bag)
  const toggleBag = useBerryStore((s) => s.toggleBag)
  const { data, loading, error, reload } = useAsync(() => fetchBerries(30), [])

  const [query, setQuery] = useState('')
  const [flavor, setFlavor] = useState<string | null>(null)
  const [firmness, setFirmness] = useState<string | null>(null)

  const all = useMemo(() => data ?? [], [data])
  const firmnesses = useMemo(() => listFirmnesses(all), [all])
  const filters = { query, flavor, firmness }
  const visible = useMemo(() => filterBerries(all, filters), [all, query, flavor, firmness]) // eslint-disable-line react-hooks/exhaustive-deps
  const filtered = hasActiveFilters(filters)

  const clearFilters = () => {
    setQuery('')
    setFlavor(null)
    setFirmness(null)
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={loading || error ? [] : visible}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="berries" />
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>Guia de PokéBerries</Text>
              <Text style={styles.heroText}>
                {all.length > 0 && !loading ? `${all.length} berries da PokéAPI. ` : ''}Veja sabores, firmeza e tempo de crescimento e monte sua bolsa.
              </Text>
            </View>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nome, sabor ou firmeza…" />
            <Text style={styles.filterLabel}>Sabor</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="Todos" selected={flavor === null} onPress={() => setFlavor(null)} />
              {FLAVORS.map((f) => (
                <Chip key={f} label={flavorLabel(f)} emoji={flavorEmoji(f)} selected={flavor === f} onPress={() => setFlavor(flavor === f ? null : f)} />
              ))}
            </ScrollView>
            <Text style={styles.filterLabel}>Firmeza</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="Todas" selected={firmness === null} onPress={() => setFirmness(null)} />
              {firmnesses.map((f) => (
                <Chip key={f} label={firmnessLabel(f)} selected={firmness === f} onPress={() => setFirmness(firmness === f ? null : f)} />
              ))}
            </ScrollView>
            {!loading && !error && all.length > 0 ? (
              <View style={styles.countRow}>
                <Text style={styles.count}>{pluralize(visible.length, 'berry encontrada', 'berries encontradas')}</Text>
                {filtered ? (
                  <Text style={styles.clear} onPress={clearFilters} accessibilityRole="button" accessibilityLabel="Limpar filtros">
                    Limpar filtros
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <BerryCard
              berry={item}
              inBag={isInBag(bag, item.id)}
              onPress={() => router.push({ pathname: '/berry/[name]', params: { name: item.name } })}
              onToggleBag={() => toggleBag(toFavorite(item))}
            />
          </View>
        )}
        ListEmptyComponent={
          loading ? (
            <LoadingState label="Carregando berries…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : all.length === 0 ? (
            <MessageState emoji="🍒" title="Nenhuma berry disponível" hint="A PokéAPI não retornou berries agora." actionLabel="Tentar novamente" onAction={reload} />
          ) : (
            <MessageState emoji="🔍" title="Nenhuma berry encontrada" hint="Tente outro termo ou remova alguns filtros." actionLabel="Limpar filtros" onAction={clearFilters} />
          )
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 4 },
  hero: { gap: 4, paddingTop: 4 },
  heroTitle: { color: colors.text, fontSize: 24, fontWeight: '900' },
  heroText: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  filterLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  chips: { gap: 8, paddingRight: 8 },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  count: { color: colors.textMuted, fontSize: 13 },
  clear: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  row: { gap: 12 },
  cell: { flex: 1, maxWidth: '48.5%' },
})
