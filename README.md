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

## Estado atual

Projeto em planejamento técnico. Nenhuma funcionalidade do aplicativo foi implementada ainda.
