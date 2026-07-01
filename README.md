# Painel de Sensores Embarcados

Dashboard web que consome a API de sensores embarcados e exibe os dados em cards de resumo, gráficos e uma tabela paginada. Construído com [Vite](https://vitejs.dev/) + TypeScript (vanilla, sem framework de UI).

acesse em: https://embarcados-front-end.vercel.app/

![status](https://img.shields.io/badge/build-passing-brightgreen)

## Índice

- [Visão geral](#visão-geral)
- [Stack](#stack)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Scripts disponíveis](#scripts-disponíveis)
- [Estrutura do projeto](#estrutura-do-projeto)
- [API consumida](#api-consumida)
- [Responsividade](#responsividade)
- [Decisões técnicas](#decisões-técnicas)
- [Roadmap / possíveis melhorias](#roadmap--possíveis-melhorias)

## Visão geral

A aplicação busca os registros do endpoint `/api/sensor` e apresenta:

- **Cards de resumo** — total de leituras, número de dispositivos distintos e último status registrado.
- **Gráfico de rosca** — distribuição das leituras por `status`.
- **Gráfico de barras** — total de leituras por `device_id`.
- **Gráfico de linha temporal** — leituras agrupadas por dia, uma série por dispositivo.
- **Tabela paginada** — histórico completo de leituras (data/hora, dispositivo e status).
- **Filtro por dispositivo** e **botão de atualização manual**, que reconsultam a API e re-renderizam toda a UI.

## Stack

| Camada         | Tecnologia                                                        |
| -------------- | ------------------------------------------------------------------ |
| Build/dev tool  | [Vite](https://vitejs.dev/) 6                                     |
| Linguagem      | TypeScript 5 (`strict` habilitado)                                |
| Gráficos       | [Chart.js](https://www.chartjs.org/) 4 + `chartjs-adapter-date-fns` |
| Estilo         | CSS puro (sem framework), tema dark, mobile-first                 |

Não há framework de UI (React/Vue/etc.) — a manipulação do DOM é feita diretamente via `innerHTML` e listeners nativos, mantendo o bundle pequeno e sem dependências extras.

## Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior
- npm 9+ (ou outro gerenciador compatível, ajustando os comandos abaixo)

## Instalação

```bash
git clone <url-do-repositorio>
cd embarcados-front-end
npm install
```

## Scripts disponíveis

| Comando           | Descrição                                                              |
| ------------------ | ------------------------------------------------------------------------ |
| `npm run dev`      | Inicia o servidor de desenvolvimento do Vite com hot reload            |
| `npm run build`    | Roda o type-check (`tsc -b`) e gera o bundle de produção em `dist/`    |
| `npm run preview`  | Serve localmente o build gerado em `dist/`, para validar antes do deploy |

Após `npm run dev`, a aplicação fica disponível em `http://localhost:5173`.

## Estrutura do projeto

```
.
├── index.html            # HTML raiz, carrega src/main.ts como módulo ES
├── public/
│   └── favicon.svg
├── src/
│   ├── main.ts            # Ponto de entrada: monta a UI e orquestra o fluxo de dados
│   ├── api.ts              # Cliente HTTP: busca e ordena os dados do endpoint /api/sensor
│   ├── types.ts            # Tipos TypeScript compartilhados (SensorReading)
│   ├── charts.ts            # Criação/atualização dos gráficos (Chart.js)
│   ├── table.ts             # Renderização da tabela paginada
│   ├── utils.ts             # Funções puras auxiliares (agrupamento, formatação, cores)
│   └── style.css            # Estilos globais, tema dark e breakpoints responsivos
├── tsconfig.json
├── vite.config.ts
└── package.json
```

Cada módulo tem uma responsabilidade única: `api.ts` não conhece DOM, `charts.ts`/`table.ts` não fazem fetch, e `main.ts` é a única camada que conecta os dados à interface.

## API consumida

- **Endpoint**: `https://embarcados-server.onrender.com/api/sensor`
- **Método**: `GET`
- **Formato de resposta**: array JSON de leituras, no formato:

```ts
interface SensorReading {
  _id: string;
  device_id: string;   // ex.: "hcsr04", "pir", "mq135"
  status: string;       // ex.: "detectado", "ausente", "erro", "ativado", "normal"
  timestamp: string;    // ISO 8601
  __v: number;
}
```

A URL está centralizada em `src/api.ts` (`API_URL`) — para apontar para outro ambiente (ex.: staging local), basta alterar essa constante.

> A API roda em um serviço gratuito do Render, que hiberna após inatividade. A primeira requisição após um período ocioso pode levar alguns segundos para responder.

## Responsividade

O layout é mobile-first, com breakpoints em `720px`, `600px` e `480px` (`src/style.css`):

- Cabeçalho e controles empilham verticalmente em telas estreitas.
- Gráficos usam containers de altura fixa (`.chart-wrap`) com `maintainAspectRatio: false`, evitando distorções.
- A tabela tem rolagem horizontal própria (`.table-scroll`), com uma dica visual ("arraste para o lado") quando o conteúdo não cabe na tela.

Testado manualmente em viewports de 320px, 375px, 768px e desktop.

## Decisões técnicas

- **Sem framework de UI**: o volume de estado e interação da tela é pequeno (fetch, filtro, paginação), então DOM manual mantém o projeto simples e o bundle leve.
- **Chart.js via tree-shaking manual**: apenas os controllers/elementos usados são registrados (`Chart.register(...)`), reduzindo o tamanho do bundle final.
- **Paginação client-side**: como a API retorna o dataset completo em uma única chamada, a paginação da tabela é feita em memória (`src/table.ts`), sem chamadas adicionais ao servidor.
- **TypeScript em modo `strict`**: erros de tipo (ex.: incompatibilidade em datasets do Chart.js) são pegos em tempo de build via `npm run build`.

## Roadmap / possíveis melhorias

- [ ] Testes automatizados (unitários para `utils.ts`, E2E para o fluxo de filtro/paginação)
- [ ] Auto-refresh periódico (polling) além do botão manual
- [ ] Cache local (localStorage) para reduzir chamadas em recarregamentos consecutivos
- [ ] Ordenação por coluna na tabela
