# PokéBerry Dex — React Native (Expo)

Guia mobile de PokéBerries feito com **React Native + Expo (SDK 58) + TypeScript**. Explore 30 berries da [PokéAPI](https://pokeapi.co/) (API pública e sem chave), veja os **sabores** (picante, seco, doce, amargo e azedo) com barras de potência, a **firmeza** e o **tempo de crescimento**, **busque** por nome, sabor ou firmeza e monte sua **bolsa de berries favoritas** salva no aparelho com AsyncStorage. Funciona em **iOS, Android e Web** (react-native-web), sem backend nem segredos.

<p align="center">
  <img src="docs/screenshot.png" alt="Guia de PokéBerries com busca, filtros de sabor e firmeza e cards das berries" width="300" />
</p>

## Funcionalidades

- **Berries**: grade com sprite, número, nome, firmeza, tempo de crescimento e sabores.
- **Busca** por nome, sabor traduzido ou firmeza, tolerante a acentos e maiúsculas.
- **Filtros** por sabor (Picante, Seco, Doce, Amargo, Azedo) e por firmeza, combináveis com a busca.
- **Detalhe da berry**: sprite, firmeza, sabor predominante, tipo do Presente Natural, barras dos cinco sabores, crescimento por estágio, colheita máxima, tamanho, maciez e secura do solo.
- **Bolsa de berries** salva no AsyncStorage (Zustand `persist`), com remoção individual, crescimento médio e limpeza com confirmação.
- **Estados de carregamento, erro com "Tentar novamente" e vazio**.
- **Visual escuro em tons de verde**, pensado primeiro para celular, com rótulos de acessibilidade.

## Stack

- Expo SDK 58, React Native 0.89, React 19, TypeScript (strict)
- Expo Router (navegação baseada em arquivos)
- Zustand + `@react-native-async-storage/async-storage`
- react-native-web (execução no navegador)
- Jest (`jest-expo`) + `@testing-library/react-native`
- ESLint (`eslint-config-expo`)
- GitHub Actions (lint, type check, testes e export web) em Node 22

## Estrutura de pastas

```
src/
├── app/          # Rotas (Expo Router): berries, bolsa e detalhe da berry
├── components/   # Cards, abas, busca, chips, botões e estados
├── services/     # Cliente HTTP e serviço da PokéAPI (berries)
├── store/        # Bolsa de berries persistida no AsyncStorage
├── hooks/        # useAsync, useHydrated
├── utils/        # Traduções, busca, filtros e formatação
├── theme/        # Paleta escura e cores dos sabores
├── types/        # Tipos do domínio
└── __tests__/    # Testes das telas
```

## Como rodar

Requer Node.js 22 ou superior.

```bash
npm install
npx expo start
```

Depois:

- **Expo Go (celular)**: instale o app **Expo Go**, escaneie o QR code exibido no terminal (celular e computador na mesma rede).
- **Emulador**: pressione `a` (Android) ou `i` (iOS, somente macOS).
- **Navegador**: pressione `w` ou rode `npm run web`.

### Scripts

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Jest (jest-expo + Testing Library)
npm run build:web   # expo export --platform web (gera dist/)
```

## API

- `https://pokeapi.co/api/v2/berry?limit=30` — lista de berries (nomes).
- `https://pokeapi.co/api/v2/berry/{name}` — detalhes de uma berry (sabores, firmeza, crescimento).

## Licença

Projeto de portfólio, uso livre para estudo.
