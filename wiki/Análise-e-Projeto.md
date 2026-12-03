# Análise e Projeto do Software

## Projeto arquitetural
O sistema é uma aplicação web **Next.js** que se comunica com um banco **Supabase (PostgreSQL)** e devolve ao colaborador o tempo trabalhado por dia. O backend é orientado a objetos e organizado em camadas.

```mermaid
flowchart LR
  U[Colaborador<br/>Navegador] --> UI[Telas React<br/>login, home, dashboard, perfil, jogo]
  UI --> SA[Server Actions]
  SA --> SV[Services<br/>PontoService, ContaService]
  SV --> D[Domínio<br/>Jornada]
  SV --> R[Repository<br/>RegistroPontoRepository]
  R --> DB[(Supabase<br/>Funcionarios, Registro_pontos)]
  SV --> AU[Supabase Auth]
  UI -. sessão .-> NA[NextAuth]
  NA --> AU
```

**Implantação:** aplicação Next.js (servidor Node) + Supabase gerenciado na nuvem.

## Projeto de componentes

### Diagrama de classes (backend)
```mermaid
classDiagram
  class Jornada {
    -registros: RegistroPonto[]
    +marcacoes
    +estado() Estado
    +segundosPorDia(agora) Map
    +resumo(agora) ResumoDashboard
  }
  class RegistroPontoRepository {
    +inserir(funcionarioId, tipo, dataHora) boolean
    +listarDesde(funcionarioId, desde) RegistroPonto[]
  }
  class PontoService {
    -repo: RegistroPontoRepository
    +registrar(funcionarioId, tipo) Resultado
    +carregarResumo(funcionarioId) ResumoDashboard
  }
  class ContaService {
    +alterarEmail(...) Resultado
    +alterarSenha(...) Resultado
  }
  PontoService --> RegistroPontoRepository
  PontoService ..> Jornada : cria
```

### Módulos
| Módulo | Pasta | Função |
| --- | --- | --- |
| Autenticação | `src/lib/auth.ts`, `src/app/api/auth` | Login por credenciais; valida no Supabase Auth e confere o cadastro em `Funcionarios` |
| Registro de ponto | `src/app/home` | Botões de ponto, cronômetro e histórico |
| Dashboard | `src/app/dashboard` | Horas hoje/semana, por dia, dias trabalhados e estado atual |
| Perfil | `src/app/profile` | Dados do colaborador e troca de e-mail/senha |
| Escritório 2D | `src/components/game`, `src/app/jogo` | Mapa do Tiled renderizado com Phaser |
| Domínio e serviços | `src/domain`, `src/server` | Regras de negócio e acesso a dados |

### Modelo de dados
- `Funcionarios` (id, nome, e-mail)
- `Registro_pontos` (funcionario_id, tipo: inicio/pausa/retomada/fim, data_hora)

## Propriedades de projeto (opcional)
- **Separação de responsabilidades:** telas não acessam o banco; as Server Actions só obtêm a sessão e delegam aos serviços.
- **Encapsulamento do acesso a dados:** só `RegistroPontoRepository` conhece o nome da tabela e as colunas.
- **Injeção de dependência simples:** `PontoService` recebe o repositório pelo construtor.
- **Regra de negócio isolada:** `Jornada` calcula horas por dia (incluindo jornadas que cruzam a meia-noite) sem depender de banco ou framework.
