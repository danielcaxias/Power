# Arquitetura do Power

## 1. Objetivo

Construir um PWA mobile-first para registro de treinamento e acompanhamento de evolução, com funcionamento local, sincronização em nuvem e recuperação confiável dos dados.

A arquitetura deve permitir mudar o provedor de nuvem sem reescrever as regras de negócio.

## 2. Decisões iniciais

- **Interface:** HTML semântico, CSS e JavaScript em módulos ES.
- **Build:** Vite, já configurado para desenvolvimento local, módulos e geração da versão de produção.
- **PWA:** Web App Manifest e Service Worker, adicionados depois que o fluxo principal estiver estável.
- **Persistência local:** IndexedDB, já implementado para as coleções principais. Não usar localStorage para guardar histórico, treinos ou fotos.
- **Nuvem:** Firebase Authentication, Cloud Firestore e Cloud Storage.
- **Gráficos:** biblioteca de gráficos isolada atrás de um módulo de apresentação; a escolha final será feita quando os indicadores estiverem definidos.
- **Testes:** testes unitários das regras de domínio e testes de integração para persistência, importação e sincronização.

Não introduzir framework de interface sem uma necessidade concreta. O objetivo é manter a aplicação compreensível e modular.

## 3. Organização proposta

```text
Power/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── manifest.webmanifest
│   ├── icons/
│   └── images/
├── src/
│   ├── main.js
│   ├── app/
│   │   ├── router.js
│   │   └── bootstrap.js
│   ├── core/
│   │   ├── ids.js
│   │   ├── dates.js
│   │   ├── units.js
│   │   └── validation/
│   ├── domain/
│   │   ├── training/
│   │   ├── exercises/
│   │   ├── cardio/
│   │   ├── mobility/
│   │   ├── body/
│   │   └── statistics/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── workouts/
│   │   ├── exercise-library/
│   │   ├── cardio/
│   │   ├── mobility/
│   │   ├── body/
│   │   ├── history/
│   │   ├── statistics/
│   │   └── settings/
│   ├── data/
│   │   ├── repositories/
│   │   ├── local/
│   │   ├── cloud/
│   │   └── backup/
│   ├── ui/
│   │   ├── components/
│   │   ├── layouts/
│   │   └── styles/
│   └── assets/
├── tests/
│   ├── unit/
│   └── integration/
└── docs/
```

A estrutura é uma direção inicial, não uma obrigação de criar todos os diretórios vazios. Diretórios e arquivos serão adicionados quando houver código real para eles.

## 4. Camadas e dependências

- **Domain:** regras puras, cálculos, validações e entidades. Não conhece DOM, IndexedDB ou Firebase.
- **Features:** coordena os casos de uso e a interação das telas com o domínio.
- **Data / repositories:** define contratos para salvar e consultar dados.
- **Local adapter:** implementa os contratos usando IndexedDB.
- **Cloud adapter:** implementa sincronização com Firebase.
- **UI:** apresenta estado e encaminha ações; não contém regras de cálculo ou persistência.

Direção permitida: UI → Features → Domain e Features → Repositories → adapters. O domínio não importa código de infraestrutura.

## 5. Estratégia de dados

O Power será local-first: registrar um treino não deve depender de conexão. A gravação local deve ser confirmada antes de informar que a ação foi salva.

A sincronização será uma etapa separada, com estado explícito (pendente, sincronizado ou erro). Atualmente o app grava localmente; Firebase ainda não está conectado. Não presumir que uma gravação local significa que a nuvem já recebeu os dados.

Firestore deve armazenar registros separados por entidade, e não todo o histórico em um único documento. Fotos e outros arquivos binários devem ficar no Cloud Storage; o banco guarda seus metadados e referências.

## 6. Integridade e sincronização

- IDs estáveis e únicos para registros.
- Datas armazenadas em formato padronizado (ISO 8601/UTC), com apresentação no fuso local.
- Exclusões sincronizáveis por tombstones, para que um registro apagado em um aparelho não reapareça em outro.
- Política de conflito definida por entidade; não aplicar "última gravação vence" indiscriminadamente a sessões, séries ou medidas.
- Operações de sincronização idempotentes e retomáveis.
- Regras de segurança do Firebase com testes automatizados.
- Nunca confiar apenas na validação da interface: validar também no domínio e nas regras de acesso.

## 7. Backup, importação e exportação

O formato de backup terá versão explícita e metadados de criação e versão do aplicativo.

A exportação completa deve incluir dados estruturados e mídias. A proposta é um pacote ZIP com um arquivo JSON de manifesto/dados e arquivos de fotos em diretório próprio. Exportações tabulares CSV serão complementares e não substituem o backup completo.

Fluxo obrigatório de importação:
1. Ler o arquivo sem alterar a base atual.
2. Validar formato, versão, limites, IDs, tipos e referências.
3. Mostrar um resumo do conteúdo que será importado.
4. Definir explicitamente se a operação será restauração integral ou mesclagem.
5. Fazer cópia de segurança dos dados atuais antes de uma operação destrutiva.
6. Aplicar a importação em transação ou estratégia recuperável.
7. Verificar o resultado e só então marcar a operação como concluída.

Uma versão desconhecida ou arquivo inválido deve ser recusado sem apagar ou modificar os dados atuais. Migrações de versões antigas serão funções explícitas e testadas.

## 8. Fotos e privacidade

Fotos de progresso são dados pessoais sensíveis no sentido cotidiano, mesmo sem serem necessariamente dados sensíveis na definição legal. Não devem ser públicas por padrão.

- Armazenamento local em IndexedDB e nuvem privada no Storage.
- Regras de acesso restritas ao UID autenticado.
- Não colocar imagens em cache público do Service Worker.
- Backup deve incluir as fotos ou informar claramente quando uma mídia não puder ser incluída.
- Oferecer exclusão de foto e de conta/dados em uma etapa futura, com confirmação e explicação do alcance.

## 9. PWA e cache

O Service Worker será adicionado depois que os caminhos de produção estiverem estáveis. A estratégia de cache deve evitar servir HTML ou JavaScript antigo após uma atualização.

- Usar arquivos versionados/hash gerados pelo build sempre que possível.
- Manter uma estratégia explícita de atualização do app.
- Não cachear respostas privadas do Firebase nem dados pessoais.
- Testar instalação, atualização e uso offline em Android.

## 10. Qualidade

Antes de concluir um módulo:
- regras de domínio testadas;
- validação de entradas e estados vazios;
- erros apresentados sem perder dados;
- interface utilizável em telas pequenas;
- acessibilidade básica (rótulos, foco, contraste e controles);
- testes de persistência e recuperação quando aplicável.

## 11. Fora do primeiro marco

Autenticação, sincronização, fotos na nuvem, importação/exportação completa e PWA offline serão implementados em etapas próprias. A modelagem deve prevê-los desde o início, mas não vamos ativar várias fontes de complexidade antes de validar o fluxo central de treino.
