# Contribuindo com o Power

## Desenvolvimento local

Requisitos: Node.js 22 ou superior e npm.

```bash
npm install
npm run dev
```

## Antes de enviar alterações

```bash
npm test
npm run build
```

## Regras do projeto

- Mantenha regras de negócio fora da interface.
- Use IndexedDB para dados persistentes; não grave histórico no localStorage.
- Toda alteração no formato de backup exige revisão de `schemaVersion` e testes de compatibilidade.
- Não apague dados do usuário em operações de importação sem confirmação e estratégia de recuperação.
- Não exponha dados pessoais, fotos ou credenciais em logs, commits ou issues.
- Atualize a documentação quando mudar uma decisão arquitetural.
