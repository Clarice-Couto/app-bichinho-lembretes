# 🌵 Mandacaru

Um bichinho que guarda o que tu não quer esquecer. Tu fala (ou escreve) "a Maria me pediu o relatório pra sexta" e ele entende, guarda e te lembra na hora certa. Sem IA paga, sem conta, sem nuvem: tudo fica no teu celular.

## O que já faz (v1)

- **Fala ou escreve**: toca no mandacaru e fala. Ele entende quando ("amanhã às 15h", "sexta", "dia 20", "daqui a 2 horas"), quem ("a Maria me pediu", "o Pedro ficou de me mandar") e o tipo (tarefa, cobrança, compra, ideia).
- **"Entendi assim"**: depois de guardar, ele mostra o que entendeu e tu corrige com um toque.
- **Lembretes no celular**: aviso na hora, aviso na véspera das cobranças, resumo da noite e ideias no domingo.
- **Pessoas**: o que tu deve pra cada um e o que te devem, com botão de cobrar no WhatsApp.
- **Humor**: o mandacaru fica feliz quando tu resolve, emburrado quando acumula e dramático quando atrasa.
- **Privacidade**: os dados ficam só no aparelho (SQLite). Dá pra apagar tudo em Ajustes.

## Testar no celular hoje (Expo Go, grátis)

1. Instala o app **Expo Go** (Play Store ou App Store).
2. No computador: `npm install` e depois `npx expo start`.
3. Escaneia o QR code com o Expo Go (Android) ou com a câmera (iPhone).

No Expo Go o reconhecimento de voz próprio não roda; o app sugere usar o microfone do teclado, que funciona igual. Os lembretes funcionam.

## APK de verdade para Android (voz nativa)

1. Cria uma conta grátis em expo.dev.
2. `npx eas-cli login` e depois `npx eas-cli build -p android --profile preview`.
3. No fim sai um link para baixar o `.apk` e instalar (e mandar pra amigas testarem).

No iPhone, um app instalável precisa da conta de desenvolvedora da Apple (US$ 99/ano). Até lá, o Expo Go resolve.

## Para desenvolver

- `npm test` (testes do entendedor, dos lembretes e dos sprites)
- `npm run typecheck`
- `npx expo lint`
- `npx expo start --web` abre a versão web (guarda no navegador)

## Estrutura

- `src/cerebro`: entende a frase em português (regras, sem IA)
- `src/personalidade`: as falas da amiga sincera nordestina
- `src/lembretes`: planeja e agenda as notificações
- `src/componentes/pixel`: o mandacaru em pixel art
- `src/app`: telas (Casa, Guardados, Pessoas, Ajustes, Corrigir, Boas-vindas)
