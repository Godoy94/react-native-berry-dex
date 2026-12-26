import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { renderRouter } from 'expo-router/testing-library'
import BagScreen from '../app/bag'
import BerryDetailScreen from '../app/berry/[name]'
import BerriesScreen from '../app/index'
import { useBerryStore } from '../store/berryStore'

jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

const routes = {
  index: BerriesScreen,
  bag: BagScreen,
  'berry/[name]': BerryDetailScreen,
}

const raw = (id: number, name: string, firmness: string, flavors: Record<string, number>, growth = 3) => ({
  id,
  name,
  growth_time: growth,
  max_harvest: 5,
  size: 20,
  smoothness: 25,
  soil_dryness: 15,
  natural_gift_power: 60,
  natural_gift_type: { name: 'fire' },
  firmness: { name: firmness },
  item: { name: `${name}-berry` },
  flavors: ['spicy', 'dry', 'sweet', 'bitter', 'sour'].map((f) => ({ potency: flavors[f] ?? 0, flavor: { name: f } })),
})

const berries = [
  raw(1, 'cheri', 'soft', { spicy: 10 }),
  raw(2, 'chesto', 'super-hard', { dry: 10 }),
  raw(3, 'pecha', 'very-soft', { sweet: 10 }),
  raw(4, 'rawst', 'hard', { bitter: 10, spicy: 5 }),
]

type Handler = (url: string) => { body: unknown; ok?: boolean; status?: number } | undefined

const routeFetch = (handler?: Handler) => {
  const fn = jest.fn(async (url: string) => {
    const custom = handler?.(url)
    if (custom) return { ok: custom.ok ?? true, status: custom.status ?? 200, json: async () => custom.body }
    if (url.includes('/berry?')) return { ok: true, status: 200, json: async () => ({ count: berries.length, results: berries.map((b) => ({ name: b.name })) }) }
    const match = url.match(/\/berry\/([a-z0-9-]+)$/)
    if (match) {
      const found = berries.find((b) => b.name === match[1])
      return found ? { ok: true, status: 200, json: async () => found } : { ok: false, status: 404, json: async () => ({}) }
    }
    return { ok: false, status: 404, json: async () => ({}) }
  })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

beforeEach(() => {
  useBerryStore.setState({ bag: [] })
  routeFetch()
})

describe('tela de berries', () => {
  it('lista as berries com firmeza traduzida', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('Cheri')).toBeTruthy()
    expect(screen.getByText('4 berries encontradas')).toBeTruthy()
    expect(screen.getByText(/Super dura · ⏱ 3 horas/)).toBeTruthy()
  })

  it('busca por nome', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Cheri')
    await fireEvent.changeText(screen.getByLabelText('Buscar por nome, sabor ou firmeza…'), 'pech')
    await waitFor(() => expect(screen.queryByText('Cheri')).toBeNull())
    expect(screen.getByText('Pecha')).toBeTruthy()
    expect(screen.getByText('1 berry encontrada')).toBeTruthy()
  })

  it('filtra por sabor e por firmeza', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Cheri')
    await fireEvent.press(screen.getByRole('radio', { name: 'Picante' }))
    await waitFor(() => expect(screen.queryByText('Pecha')).toBeNull())
    expect(screen.getByText('Cheri')).toBeTruthy()
    expect(screen.getByText('Rawst')).toBeTruthy()
    await fireEvent.press(screen.getByRole('radio', { name: 'Dura' }))
    await waitFor(() => expect(screen.queryByText('Cheri')).toBeNull())
    expect(screen.getByText('1 berry encontrada')).toBeTruthy()
  })

  it('mostra estado vazio e limpa os filtros', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Cheri')
    await fireEvent.changeText(screen.getByLabelText('Buscar por nome, sabor ou firmeza…'), 'zzzz')
    expect(await screen.findByText('Nenhuma berry encontrada')).toBeTruthy()
    await fireEvent.press(screen.getAllByRole('button', { name: 'Limpar filtros' })[0])
    expect(await screen.findByText('Cheri')).toBeTruthy()
  })

  it('mostra erro e tenta novamente', async () => {
    let fail = true
    routeFetch((url) => (fail && url.includes('/berry?') ? { ok: false, status: 500, body: {} } : undefined))
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('Algo deu errado')).toBeTruthy()
    expect(screen.getByText('A PokéAPI respondeu com erro (500).')).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByText('Cheri')).toBeTruthy()
  })

  it('guarda uma berry na bolsa pelo card', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Cheri')
    await fireEvent.press(screen.getByLabelText('Adicionar Cheri à bolsa'))
    expect(useBerryStore.getState().bag.map((b) => b.name)).toEqual(['cheri'])
    expect(await screen.findByLabelText('Remover Cheri da bolsa')).toBeTruthy()
    expect(screen.getByText('🎒 Bolsa (1)')).toBeTruthy()
  })

  it('abre o detalhe ao tocar no card', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Rawst')
    await fireEvent.press(screen.getByLabelText('Ver berry Rawst'))
    expect(await screen.findByText('Cultivo e atributos')).toBeTruthy()
    expect(screen.getByLabelText('Sabor Picante: potência 5')).toBeTruthy()
  })
})

describe('tela de detalhe', () => {
  it('mostra sabores, firmeza e cultivo', async () => {
    await renderRouter(routes, { initialUrl: '/berry/cheri' })
    expect(await screen.findByText('Sabores')).toBeTruthy()
    expect(screen.getByText('Firmeza: Macia')).toBeTruthy()
    expect(screen.getByText('🌶️ Predominante: Picante')).toBeTruthy()
    expect(screen.getByText('Tipo Fogo')).toBeTruthy()
    expect(screen.getByText('2 cm')).toBeTruthy()
  })

  it('guarda e remove da bolsa pelo detalhe', async () => {
    await renderRouter(routes, { initialUrl: '/berry/pecha' })
    await fireEvent.press(await screen.findByLabelText('Adicionar Pecha à bolsa'))
    expect(useBerryStore.getState().bag[0]?.dominantFlavor).toBe('sweet')
    await fireEvent.press(await screen.findByLabelText('Remover Pecha da bolsa'))
    expect(useBerryStore.getState().bag).toEqual([])
  })

  it('mostra erro para berry inexistente', async () => {
    await renderRouter(routes, { initialUrl: '/berry/nada' })
    expect(await screen.findByText('Berry não encontrada.')).toBeTruthy()
  })
})

describe('tela da bolsa', () => {
  it('mostra estado vazio', async () => {
    await renderRouter(routes, { initialUrl: '/bag' })
    expect(await screen.findByText('Sua bolsa está vazia')).toBeTruthy()
  })

  it('lista, remove e esvazia a bolsa com confirmação', async () => {
    useBerryStore.setState({
      bag: [
        { id: 1, name: 'cheri', item: 'cheri-berry', firmness: 'soft', growthTime: 3, dominantFlavor: 'spicy' },
        { id: 2, name: 'chesto', item: 'chesto-berry', firmness: 'super-hard', growthTime: 3, dominantFlavor: 'dry' },
      ],
    })
    await renderRouter(routes, { initialUrl: '/bag' })
    expect(await screen.findByText('Cheri')).toBeTruthy()
    expect(screen.getByText(/2 berries guardadas/)).toBeTruthy()
    await fireEvent.press(screen.getByLabelText('Remover Chesto da bolsa'))
    await waitFor(() => expect(screen.queryByText('Chesto')).toBeNull())
    await fireEvent.press(screen.getByRole('button', { name: 'Esvaziar bolsa' }))
    await fireEvent.press(await screen.findByRole('button', { name: 'Sim, esvaziar' }))
    expect(await screen.findByText('Sua bolsa está vazia')).toBeTruthy()
    expect(useBerryStore.getState().bag).toEqual([])
  })
})
