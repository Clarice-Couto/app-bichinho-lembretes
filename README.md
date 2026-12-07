# Mandacaru 🌵

App de lembretes por voz com um bichinho que guarda tudo o que você fala e te cobra na hora certa, como uma amiga sincera nordestina.

> "A Maria me pediu o relatório até sexta" → **Cobrança** · 👤 Maria · ⏰ sexta
> Mandacaru: *"Anotei, visse? Coisa pra Maria, sexta. Não vou deixar tu esquecer."*

**Princípios:** tudo fica no celular (sem conta, sem servidor), custo zero para rodar (sem IA paga) e personalidade acima de funcionalidade.

## Status: semana 1

- [x] Projeto Expo (iPhone + Android + web) com Expo Router
- [x] Tela **Casa**: mandacaru provisório com 4 humores (neutro, feliz, emburrado, dramático) e campo "Me conta o que tu não quer esquecer"
- [x] Tela **Guardados**: separado por Cobrança, Tarefa, Compra e Ideia, com toque para resolver
- [x] **Cérebro** (`src/cerebro/entender.ts`): entende quem, quando e tipo em português, sem internet, com 22 testes
- [ ] Semana 2: salvar no celular (expo-sqlite) e arte final do personagem
- [ ] Semana 4: falar em vez de digitar (reconhecimento de voz do aparelho)
- [ ] Semana 5: notificações e resumo do dia

## Rodar

```bash
npm install
npx expo start      # abre no celular pelo app Expo Go (lê o QR code)
npm test            # testes do cérebro
npm run typecheck
```

## Estrutura

```
src/
  app/              telas (Expo Router)
  cerebro/          entende as frases (regras + testes)
  componentes/      Mandacaru.tsx (personagem em SVG)
  estado/           guardados (em memória na semana 1)
  personalidade/    as falas do Mandacaru
```
