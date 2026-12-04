# Power

Aplicativo pessoal de acompanhamento de treinamento, cardio, HIIT, mobilidade e evolução corporal.

O Power será desenvolvido como uma aplicação web responsiva e instalável (PWA), com prioridade para uso em celular, armazenamento local e sincronização opcional na nuvem.

## Escopo

- **Treinamento:** rotinas, biblioteca de exercícios, séries, repetições, cargas e histórico.
- **Cardio e HIIT:** duração, distância, velocidade, intervalos configuráveis e observações.
- **Mobilidade:** biblioteca de alongamentos e exercícios de mobilidade.
- **Corpo:** peso, altura, medidas, percentual de gordura e fotos de progresso.
- **Estatísticas:** volume, frequência, duração, evolução de exercícios e distribuição por grupos musculares.
- **Dados:** importação, exportação e restauração de backups versionados.
- **Sincronização:** conta e sincronização entre dispositivos, com Firebase.

## Princípios do projeto

1. A lógica do aplicativo não deve depender diretamente do Firebase.
2. Os dados locais devem continuar acessíveis sem conexão.
3. Importações precisam ser validadas antes de alterar dados existentes.
4. Dados e mídias devem ter estratégia de backup e restauração.
5. Cada módulo deve poder ser testado sem depender da interface.
6. Segurança, integridade e recuperação dos dados têm prioridade sobre conveniência visual.

## Documentação

- [Arquitetura](ARCHITECTURE.md)
- [Modelo de dados](DATA_MODEL.md)
- [Roadmap](ROADMAP.md)

## Estado atual — versão 0.1.0

Já existe uma primeira versão funcional local com:
- Interface responsiva e navegação por áreas.
- Cadastro de rotinas com seleção de exercícios, registro de sessões de musculação com séries individualizadas, sugestões do treino anterior e timer de descanso.
- Biblioteca inicial de exercícios.
- Registro de cardio, protocolos HIIT com temporizador guiado, sugestão editável de velocidade e mobilidade.
- Registro de peso e medidas corporais.
- Histórico, indicadores básicos e tema claro/escuro.
- Persistência local em IndexedDB.
- Exportação e restauração de backup JSON versionado, além de CSV de atividades.
- PWA inicial e pipeline de testes/build no GitHub Actions.

Ainda não estão implementados: sincronização Firebase, fotos de progresso, sugestões automáticas do treino anterior, edição detalhada de séries e gráficos avançados. Consulte o roadmap antes de considerar essas áreas concluídas.

## Desenvolvimento

Consulte [CONTRIBUTING.md](CONTRIBUTING.md) para executar o projeto localmente. A configuração do Firebase está documentada em [FIREBASE_SETUP.md](FIREBASE_SETUP.md) e não é necessária para usar o armazenamento local.
