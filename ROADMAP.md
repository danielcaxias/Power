# Roadmap — Power

O roadmap é orientativo. Cada etapa só avança quando o critério de conclusão for atendido.

## Etapa 0 — Fundação e decisões

- [x] Repositório independente criado.
- [x] Escopo inicial registrado.
- [x] Princípios de arquitetura documentados.
- [ ] Confirmar identidade visual e nome exibido no app.
- [x] Definir ambiente local e pipeline de build/teste.

**Concluído quando:** estrutura técnica e decisões fundamentais estiverem claras, sem começar funcionalidades no escuro.

## Etapa 1 — Protótipo funcional local

- [x] Layout mobile-first e navegação.
- [x] Tema escuro e claro.
- [x] Biblioteca inicial de exercícios e categorias.
- [x] Criar rotinas com seleção de exercícios (edição ainda pendente).
- [x] Registrar sessão de treino (fluxo de início/finalização cronometrado ainda pendente).
- [x] Registrar séries, repetições e carga externa (campos específicos de peso corporal/assistência pendentes).
- [ ] Sugerir valores da sessão anterior sem preencher de forma intrusiva.
- [x] Cronômetro de descanso.
- [x] Persistência local em IndexedDB.

**Concluído quando:** o usuário consegue montar uma rotina, executar um treino, fechar/reabrir o app e encontrar os dados intactos.

## Etapa 2 — Histórico e experiência de treino

- [x] Histórico com filtros de 1 mês, 3 meses, 1 ano e todo o período.
- [x] Excluir sessões com confirmação apropriada.
- [ ] Editar sessões com formulário completo.
- [x] Observações por sessão.
- [ ] Observações por exercício.
- [ ] Estados vazios, erros e recuperação de falhas.
- [ ] Testes para cálculos e persistência.

## Etapa 3 — Cardio, HIIT e mobilidade

- [x] Registro de duração, distância e velocidade.
- [x] Sugestão editável de velocidade média a partir de distância e duração.
- [x] Protocolos HIIT configuráveis e temporizador guiado de intervalos.
- [x] Biblioteca inicial de mobilidade e alongamento.
- [ ] Observações opcionais por sessão.

## Etapa 4 — Corpo e progresso

- [x] Altura, peso, medidas em cm e percentual de gordura.
- [ ] Histórico de medidas.
- [ ] Fotos de progresso com armazenamento privado.
- [ ] Exclusão e recuperação adequadas de mídias.

## Etapa 5 — Estatísticas

- [x] Indicadores iniciais de frequência, séries e volume externo.
- [ ] Volume de carga e repetições.
- [ ] Evolução por exercício.
- [ ] Séries por grupo muscular.
- [ ] Indicadores de cardio.
- [ ] Filtros temporais consistentes.
- [ ] Definir claramente como cada métrica é calculada.

## Etapa 6 — Backup e portabilidade

- [x] Exportação JSON versionada dos dados estruturados (mídias ainda não suportadas).
- [x] Importação/restauração com validação prévia e confirmação.
- [ ] Restauração integral e mesclagem com regras explícitas.
- [x] CSV resumido de atividades.
- [ ] CSV detalhado por série e medidas.
- [ ] Testes de arquivos inválidos, versões antigas, duplicidades e falhas durante importação.

## Etapa 7 — Conta e sincronização

- [ ] Firebase Authentication.
- [ ] Repositórios cloud separados do domínio.
- [ ] Sincronização por entidade, com estados pendentes/erro/sincronizado.
- [ ] Resolução de conflitos e exclusões entre dispositivos.
- [ ] Regras Firestore e Storage restritas ao proprietário.
- [ ] Testes automatizados de segurança.
- [ ] Migração segura de dados locais para conta.

## Etapa 8 — PWA e publicação

- [ ] Manifesto, ícones e instalação no Android.
- [ ] Estratégia de cache e atualização.
- [ ] Testes offline/online e após atualização.
- [ ] Verificação de acessibilidade, desempenho e segurança.
- [ ] Publicação.

## Critérios permanentes

- Nenhuma etapa pode apagar dados sem confirmação e recuperação possível.
- Correções de bugs devem ter teste de regressão quando viável.
- Não misturar refatoração ampla com várias funcionalidades novas.
- Atualizar documentação quando uma decisão arquitetural mudar.
- Não considerar uma funcionalidade pronta apenas porque a tela está visualmente concluída.
