import { fetchBerries, fetchBerry, fetchBerryNames, mapBerry } from './berryApi'

const rawCheri = {
  id: 1,
  name: 'cheri',
  growth_time: 3,
  max_harvest: 5,
  size: 20,
  smoothness: 25,
  soil_dryness: 15,
  natural_gift_power: 60,
  natural_gift_type: { name: 'fire' },
  firmness: { name: 'soft' },
  item: { name: 'cheri-berry' },
  flavors: [
    { potency: 10, flavor: { name: 'spicy' } },
    { potency: 0, flavor: { name: 'dry' } },
  ],
}

const mockFetch = (impl: (url: string) => { ok?: boolean; status?: number; body?: unknown } | Promise<never>) => {
  const fn = jest.fn(async (url: string) => {
    const r = await impl(url)
    return { ok: r.ok ?? true, status: r.status ?? 200, json: async () => r.body }
  })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

describe('mapBerry', () => {
  it('converte os campos da PokéAPI', () => {
    expect(mapBerry(rawCheri)).toEqual({
      id: 1,
      name: 'cheri',
      growthTime: 3,
      maxHarvest: 5,
      size: 20,
      smoothness: 25,
      soilDryness: 15,
      naturalGiftPower: 60,
      naturalGiftType: 'fire',
      firmness: 'soft',
      item: 'cheri-berry',
      flavors: [
        { name: 'spicy', potency: 10 },
        { name: 'dry', potency: 0 },
      ],
    })
  })

  it('usa valores padrão para campos ausentes', () => {
    const b = mapBerry({ name: 'oran' })
    expect(b.item).toBe('oran-berry')
    expect(b.flavors).toEqual([])
    expect(b.growthTime).toBe(0)
    expect(mapBerry(null).name).toBe('')
  })
})

describe('fetchBerryNames', () => {
  it('retorna os nomes da listagem', async () => {
    const fn = mockFetch(() => ({ body: { count: 2, results: [{ name: 'cheri' }, { name: 'chesto' }] } }))
    await expect(fetchBerryNames(30)).resolves.toEqual(['cheri', 'chesto'])
    expect(fn).toHaveBeenCalledWith('https://pokeapi.co/api/v2/berry?limit=30')
  })

  it('falha com resposta inválida', async () => {
    mockFetch(() => ({ body: {} }))
    await expect(fetchBerryNames()).rejects.toThrow('Resposta inválida da PokéAPI.')
  })
})

describe('fetchBerry', () => {
  it('busca uma berry pelo nome', async () => {
    const fn = mockFetch(() => ({ body: rawCheri }))
    const b = await fetchBerry('Cheri')
    expect(b.name).toBe('cheri')
    expect(fn).toHaveBeenCalledWith('https://pokeapi.co/api/v2/berry/cheri')
  })

  it('retorna erro amigável para 404', async () => {
    mockFetch(() => ({ ok: false, status: 404 }))
    await expect(fetchBerry('nada')).rejects.toThrow('Berry não encontrada.')
  })

  it('rejeita nomes inválidos sem chamar a rede', async () => {
    const fn = mockFetch(() => ({ body: rawCheri }))
    await expect(fetchBerry('../x')).rejects.toThrow('Berry não encontrada.')
    expect(fn).not.toHaveBeenCalled()
  })

  it('trata falha de rede', async () => {
    globalThis.fetch = jest.fn(async () => {
      throw new Error('offline')
    }) as unknown as typeof fetch
    await expect(fetchBerry('cheri')).rejects.toThrow('Sem conexão com a PokéAPI. Verifique sua internet.')
  })
})

describe('fetchBerries', () => {
  it('busca os detalhes de cada berry e ordena por id', async () => {
    mockFetch((url) => {
      if (url.includes('?limit=')) return { body: { results: [{ name: 'chesto' }, { name: 'cheri' }] } }
      if (url.endsWith('/chesto')) return { body: { ...rawCheri, id: 2, name: 'chesto' } }
      return { body: rawCheri }
    })
    const list = await fetchBerries(2)
    expect(list.map((b) => b.name)).toEqual(['cheri', 'chesto'])
  })
})
