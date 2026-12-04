# Configuração futura do Firebase

O Power já possui persistência local em IndexedDB e funciona sem conta. A integração com Firebase ainda não está conectada; este documento registra o que será necessário quando a camada cloud for implementada.

## O que você precisará fazer

1. Criar um projeto no Firebase Console.
2. Registrar um aplicativo Web.
3. Ativar os provedores de autenticação escolhidos (recomendação inicial: Google e e-mail/senha).
4. Criar o banco Cloud Firestore.
5. Ativar Cloud Storage se/quando fotos de progresso forem implementadas.
6. Copiar os valores de configuração Web para um arquivo local `.env.local`, usando `.env.example` como modelo.
7. Publicar as regras de segurança de `firebase/firestore.rules` e `firebase/storage.rules` depois de revisar os caminhos definitivos da integração.

## Segurança

- Não envie arquivos `.env.local` ao GitHub.
- Não coloque credenciais de contas de serviço no navegador.
- A configuração Web do Firebase contém identificadores públicos, mas a segurança real depende de Authentication, regras de Firestore/Storage e restrições apropriadas.
- Não habilite regras abertas como `allow read, write: if true`.
- A sincronização não deve ser considerada concluída até haver testes de conflito, exclusão, recuperação offline e acesso entre contas.

## Estado

**Pendente:** projeto Firebase, provedores de login, Firestore, Storage e integração de sincronização. O Power não exige essas configurações para registrar dados localmente.
