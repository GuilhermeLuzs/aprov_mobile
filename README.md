# APROV — App Mobile

A APROV é uma plataforma de avaliação de produtos e serviços com gamificação.
Você avalia algo que comprou ou usou e ganha recompensas por isso.

## Como funciona

- O usuário escreve uma avaliação com estrelas, tags ("o que foi bom?" e
  "o que podemos melhorar?"), fotos ou vídeos e um comentário.
- Outros usuários podem concordar ou discordar da avaliação.
- A avaliação é publicada assim que é enviada. O usuário ganha **XP** na
  hora, que sobe o seu nível; **moedas** da empresa parceira, trocadas por
  cupons, e **pontos APROV**, que desbloqueiam cosméticos, são liberados
  depois de alguns dias, como proteção contra fraude.
- As empresas parceiras recebem feedback organizado sobre seus produtos.
- O Maurício, robô mascote da APROV, acompanha o usuário pelo app e ajuda a
  escrever a avaliação.

Este repositório contém o **aplicativo mobile**. Os dados vêm da API
(`aprov_backend`); o web das empresas está em `aprov_web`.

## Tecnologias

- React Native com Expo
- TypeScript
- React Navigation (stack e abas)
- TanStack Query, para os dados da API
- Expo Camera, para as fotos, os vídeos, o QR code e a câmera guiada
- Lucide (ícones)

## Estrutura de pastas

```
src/
  api/          chamadas à API, uma por assunto
  queries/      consultas e atualizações com o TanStack Query
  components/   componentes reutilizáveis
  screens/      uma pasta por tela
  navigation/   navegadores e tipos de rota
  store/        sessão e estado global simples
  mocks/        dados fixos que ficam no app, como o XP por nível
  theme/        cores, tipografia e espaçamento
  types/        tipos do domínio (usuário, empresa, produto, avaliação)
  utils/        funções auxiliares
assets/         ícones e imagens do app
```

## Como rodar

A API (`aprov_backend`) precisa estar ligada. O endereço dela fica no `.env`:

```bash
cp .env.example .env
npm install
npm start
```

O `.env.example` aponta para `http://127.0.0.1:8001/api`, que serve para abrir
o app no navegador (pressione `w`). Para o Expo Go no celular, troque
`127.0.0.1` pelo IP do computador na rede, ligue a API com
`php artisan serve --host=0.0.0.0 --port=8001` e leia o QR code. A conta de
teste é `mariana@aprov.com`, com a senha `aprov123`.

O manual completo, com a instalação das três partes, a implantação na AWS e a
execução, vai junto com a ERS do projeto.

## Padrões do repositório

**Branches:** `APV<número>-descricao-curta`, criadas a partir da `main`.
Exemplo: `APV4-tela-inicial`.

**Commits:** padrão Conventional Commits, em português.

| Tipo       | Uso                                          |
|------------|----------------------------------------------|
| `feat`     | nova funcionalidade                          |
| `fix`      | correção de bug                              |
| `refactor` | mudança de código sem alterar comportamento  |
| `style`    | ajuste visual ou de formatação               |
| `docs`     | documentação                                 |
| `chore`    | configuração, dependências, tarefas gerais   |

Exemplo: `feat: adiciona tela de interesses`
