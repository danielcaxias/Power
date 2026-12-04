# Modelo de dados — Power

Este documento descreve os conceitos e invariantes iniciais. Os campos finais serão refinados junto com os casos de uso e os testes.

## Regras gerais

- Cada registro persistente tem `id` estável (UUID).
- Registros mutáveis têm `createdAt` e `updatedAt`.
- Datas de eventos representam quando a atividade ocorreu; não confundir data do evento com data de sincronização.
- Unidades são explícitas e consistentes: peso em kg, distância em km, medidas corporais em cm, duração em segundos, velocidade em km/h.
- Valores numéricos devem ser números, não strings formatadas.
- Exclusões sincronizadas precisam preservar informação suficiente para impedir que registros antigos reapareçam.

## Entidades principais

### Exercise

Definição de um exercício da biblioteca: nome, grupo muscular principal, grupos secundários, equipamento, padrão de movimento, instruções, tipo de resistência e suporte a carga adicional.

Exercícios de peso corporal precisam distinguir:
- carga externa adicionada;
- peso corporal usado como referência, quando registrado;
- assistência, quando aplicável.

Não tratar automaticamente peso corporal total como carga externa.

### WorkoutRoutine

Rotina planejada com nome, descrição opcional, exercícios ordenados e metadados. A rotina é um modelo; não é a sessão realizada.

### WorkoutSession

Execução real de um treino, com data/hora, rotina de origem opcional, duração, observação final e lista ordenada de exercícios executados.

### ExerciseEntry e SetEntry

Uma entrada representa um exercício dentro de uma sessão. Cada série registra, conforme o tipo de exercício, repetições, carga externa, assistência, duração, distância ou outra métrica pertinente. Não obrigar todos os campos a todos os exercícios.

A sugestão de desempenho anterior é derivada do histórico; não deve sobrescrever silenciosamente o que o usuário digitou.

### CardioSession

Atividade cardiovascular com modalidade, duração, distância, velocidade média calculada, observações e data. Se distância ou velocidade for estimada a partir de outra variável, mostrar como sugestão editável, nunca como dado confirmado sem ação do usuário.

### HIITProtocol

Modelo reutilizável de intervalos, com blocos ordenados, duração e rótulo/intensidade. A execução do protocolo deve gerar uma sessão de cardio/HIIT com os intervalos realmente realizados.

### MobilitySession

Sessão de mobilidade com exercícios, duração, observações e data. A biblioteca de mobilidade pode compartilhar metadados de exercício, mas não deve forçar campos de carga e repetições quando não fizerem sentido.

### BodyMeasurement

Registro datado de peso, medidas corporais e percentual de gordura. Cada medição deve indicar unidade e, quando necessário, método/origem para evitar falsa precisão.

### ProgressPhoto

Metadados de foto: ID, data, categoria/ângulo opcional, caminho local ou referência privada no Storage. O arquivo binário não deve ser salvo como string dentro de documentos do Firestore.

### UserPreferences

Tema, unidades preferidas, configurações de descanso, preferências de cardio e outras opções de interface.

## Dados derivados

Volume, recordes, médias, frequência e gráficos são calculados a partir das sessões e séries. Evitar armazenar o mesmo total em vários lugares sem necessidade; isso cria divergência quando um treino é editado ou excluído.

## Backup

O backup deve declarar:
- `format` e `schemaVersion`;
- data de exportação;
- versão do app;
- dados por entidade;
- índice/manifesto das mídias incluídas;
- checksums das mídias, se adotados.

A importação deve validar referências entre entidades e migrar versões antigas antes de gravar.
