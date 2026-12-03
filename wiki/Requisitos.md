# Requisitos

## Histórias do projeto

| ID | História | Sprint | Entregue? |
| --- | --- | --- | --- |
| SCRUM-6 | Ajustes iniciais do projeto (repositório no GitHub, stack, definição do sistema, backlog) | 1 | Sim |
| SCRUM-11 | **Login:** como funcionário, quero entrar com e-mail e senha para acessar meus registros de ponto com segurança | 2 | Sim |
| SCRUM-17 | **Logout e proteção de páginas:** como usuário, quero sair do sistema e ter as páginas internas protegidas, para que ninguém acesse meus dados sem login | 2 | Sim |
| SCRUM-20 | **Registrar ponto:** como funcionário, quero registrar entrada, intervalo, retorno e saída com um clique | 2 | Sim |
| SCRUM-26 | **Histórico de pontos:** como colaborador, quero ver a lista dos meus pontos batidos | 4 | Sim |
| SCRUM-32 | **Feedback ao bater ponto:** como colaborador, quero receber uma confirmação ao bater ponto | 3 | Sim (ver observação) |
| SCRUM-37 | **Página de perfil:** como colaborador, quero ver meus dados para conferir se estão corretos | 3 | Sim (ver observação) |
| SCRUM-43 | **Escritório 2D:** primeira versão jogável, para o funcionário acompanhar o ponto e interagir com um escritório virtual | 4 | **Parcial** |

> O Jira lista 9 histórias; preencher aqui a história restante que consta no backlog.

**Observações**
- SCRUM-32 e SCRUM-37: no código a funcionalidade existe (confirmação ao bater ponto; página de perfil com alteração de e-mail e senha), mas as subtarefas ficaram em "A fazer" no Jira por falta de atualização do board.
- SCRUM-43 (Escritório 2D): o mapa jogável foi entregue. **Não** foram entregues: colegas online no mapa (E4), bater ponto interagindo com objetos do jogo (E5) e pontos e conquistas (E6, opcional).

## Requisitos não funcionais

| Código | Requisito |
| --- | --- |
| RNF01 | **Segurança:** autenticação por e-mail e senha (NextAuth + Supabase Auth); páginas internas só para usuários autenticados |
| RNF02 | **Segurança:** chaves privilegiadas do banco (service role) usadas apenas no servidor, nunca expostas ao navegador |
| RNF03 | **Autorização:** só acessa o sistema quem está cadastrado na tabela de funcionários |
| RNF04 | **Usabilidade:** o ponto é registrado com um clique; interface responsiva (Tailwind/daisyUI) |
| RNF05 | **Confiabilidade:** horas calculadas no fuso de Brasília; jornadas que cruzam a meia-noite são divididas entre os dias |
| RNF06 | **Portabilidade:** aplicação web, acessível por qualquer navegador moderno |
| RNF07 | **Manutenibilidade:** código em TypeScript, backend em camadas (domínio, repositório, serviços) |
