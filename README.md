# Bate Ponto

Sistema web de **controle de ponto eletrônico para empresas**. O colaborador registra início, pausa, retomada e fim da jornada pelo navegador, acompanha o tempo trabalhado por dia no dashboard e ainda pode circular por um **escritório 2D** feito com Phaser.

> Projeto desenvolvido como Trabalho Final da disciplina **Processo de Desenvolvimento de Software** (Bacharelado em Sistemas de Informação), usando **Scrum** com gestão no **Jira**.

A documentação completa (requisitos, gestão do projeto, arquitetura e conclusão) está na **Wiki deste repositório**.

## Funcionalidades

**Implementado**

- [x] Login com e-mail e senha (NextAuth + Supabase Auth); só entra quem está cadastrado na tabela `Funcionarios`
- [x] Logout e proteção das páginas internas
- [x] Registro de ponto com um clique: início, pausa, retomada e fim, com cronômetro
- [x] Histórico das marcações do colaborador
- [x] Dashboard com horas trabalhadas hoje, na semana e por dia, dias trabalhados e estado atual
- [x] Página de perfil: ver dados e alterar e-mail e senha
- [x] Escritório 2D jogável (mapa feito no Tiled, renderizado com Phaser)

**Não implementado**

- [ ] Colegas online no mapa 2D
- [ ] Bater ponto interagindo com objetos do escritório 2D
- [ ] Pontos e conquistas (opcional)
- [ ] Horas extras, banco de horas, perfil de gestor/RH e espelho de ponto para exportação

## Stack

| Camada | Tecnologia |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Actions, Turbopack, React Compiler) |
| UI | React 19, Tailwind CSS 4, daisyUI 5 |
| Jogo 2D | [Phaser 4](https://phaser.io) + mapa criado no [Tiled](https://www.mapeditor.org) |
| Autenticação | [NextAuth](https://next-auth.js.org) (credenciais) validando no Supabase Auth |
| Banco de dados | [Supabase](https://supabase.com) (PostgreSQL) |
| Linguagem | TypeScript |

## Como rodar

**Pré-requisitos:** Node.js 20+ e um projeto criado no Supabase com as tabelas `Funcionarios` e `Registro_pontos`.

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie um arquivo `.env.local` na raiz com as variáveis abaixo:

   ```env
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=uma-string-aleatoria-e-longa

   # Supabase (Project Settings > API)
   NEXT_PUBLIC_SUPABASE_URL=https://<seu-projeto>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<sua-publishable-key>
   SUPABASE_SERVICE_ROLE_KEY=<sua-service-role-key>   # só no servidor, nunca expor
   ```

   Para gerar o `NEXTAUTH_SECRET`: `openssl rand -base64 32`

3. Suba o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

4. Acesse [http://localhost:3000](http://localhost:3000) e entre com um usuário que exista **no Supabase Auth e na tabela `Funcionarios`** (mesmo e-mail nos dois).

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Sobe o build de produção |
| `npm run lint` | Roda o ESLint |

## Arquitetura

O backend é orientado a objetos e fica em camadas, separado das telas:

```
Tela (React)  →  Server Action  →  Service  →  Repository  →  Supabase
                                       ↓
                                  Jornada (domínio)
```

| Classe | Camada | Responsabilidade |
| --- | --- | --- |
| `Jornada` | Domínio | Conjunto de marcações de um funcionário: estado atual, segundos por dia, resumo do dashboard |
| `RegistroPontoRepository` | Acesso a dados | Único ponto que conhece a tabela `Registro_pontos` (inserir e listar) |
| `PontoService` | Serviço | Casos de uso: registrar ponto (validações) e carregar o resumo do dashboard |
| `ContaService` | Serviço | Casos de uso do perfil: alterar e-mail e senha |

As Server Actions (`actions.ts`) só pegam a sessão do NextAuth e delegam para os serviços.

## Estrutura

```
src/
├── app/
│   ├── api/auth/[...nextauth]/route.ts   # NextAuth
│   ├── dashboard/                        # Dashboard com horas por dia
│   ├── home/                             # Registro de ponto (cronômetro + histórico)
│   ├── jogo/                             # Escritório 2D
│   ├── profile/                          # Perfil e troca de e-mail/senha
│   ├── layout.tsx
│   └── page.tsx                          # Login
├── components/
│   ├── game/                             # Phaser (PhaserGame, MapaScene)
│   ├── LoginForm.tsx, LogoutButton.tsx
│   └── navbar.tsx, sidebar.tsx
├── domain/Jornada.ts                     # Entidade de domínio
├── server/                               # Services e Repository (backend OO)
└── lib/
    ├── auth.ts                           # Configuração do NextAuth
    ├── pontos.ts, formatarTempo.ts       # Funções puras (datas, horas, formatação)
    └── supabase/                         # Clients do Supabase (server e admin)
public/assets/                            # Tilesets e mapa do escritório (Tiled)
```

## Processo de desenvolvimento

Projeto individual, seguindo Scrum em 4 sprints, com backlog, scrum board e estimativas no Jira.

| Sprint | Período |
| --- | --- |
| Sprint 1 | 22/10 – 02/11 |
| Sprint 2 | 03/11 – 12/11 |
| Sprint 3 | 11/11 – 22/11 |
| Sprint 4 | 25/11 – 29/11 |

Entrega final e seminário: **02/12**.
