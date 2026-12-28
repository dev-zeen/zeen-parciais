# Login social (Google e Apple)

O código já está pronto no app e na API. Falta criar os IDs no Google e na Apple e preencher as chaves abaixo.

## O que colocar em cada chave

Cada chave recebe **um valor só**.

**App — `parciais/.env` (e as mesmas no EAS: `eas env:create`)**

| Chave | Valor |
|---|---|
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | ID do cliente Google do tipo **Web** |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | ID do cliente Google do tipo **iOS** |
| `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` | "Esquema de URL do iOS" do cliente **iOS** (`com.googleusercontent.apps....`) |

**API — `zeen-parciais-admin/api/.env`**

| Chave | Valor |
|---|---|
| `ZEEN_GOOGLE_WEB_CLIENT_ID` | O mesmo ID **Web** do app |
| `ZEEN_GOOGLE_IOS_CLIENT_ID` | O mesmo ID **iOS** do app |
| `ZEEN_APPLE_BUNDLE_ID` | Não preencha: o padrão já é `com.devzeen.zeenparciais` |

O cliente **Android** do Google é criado, mas o ID dele **não vai em nenhuma chave**.

Dados do app pedidos nos consoles: bundle ID (iOS) e package (Android) = `com.devzeen.zeenparciais`.

## Apple

1. developer.apple.com → **Certificates, Identifiers & Profiles** → **Identifiers** → App ID `com.devzeen.zeenparciais`.
2. Marque **Sign In with Apple** e salve.
3. Gere um build novo. Se o EAS perguntar se deve atualizar o provisioning profile, responda **sim**.

Não precisa de Service ID nem de chave `.p8`.

## Google

Tudo em **console.cloud.google.com/auth**, no mesmo projeto.

1. **Tela de consentimento** (Branding): tipo Externo, nome "Fantasy BR", e-mail de suporte, domínio `devzeen.io`, links da política e dos termos. Escopos: só `email`, `profile` e `openid`. Antes de publicar o app, clique em **Publicar app**. Enquanto estiver em teste, só os usuários de teste entram.
2. **Clientes → Criar cliente → Aplicativo da Web**. Nome "Fantasy BR Web", sem URLs. Copie o ID para `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` e `ZEEN_GOOGLE_WEB_CLIENT_ID`.
3. **Criar cliente → iOS**. Bundle ID `com.devzeen.zeenparciais`. Copie o ID para `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` e `ZEEN_GOOGLE_IOS_CLIENT_ID`, e o esquema de URL para `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME`.
4. **Criar cliente → Android**. Package `com.devzeen.zeenparciais`. Para o SHA-1:
   - **builds do EAS:** `eas credentials -p android`;
   - **Play Store:** Play Console → Integridade do app → Chave de assinatura.

   Crie um cliente Android para cada SHA-1. Não copie esses IDs para nenhuma chave.

## Depois de preencher

1. Reinicie a API.
2. Gere dev builds novos (`eas build --profile development -p ios` e `-p android`). O login social não funciona no Expo Go.

## Problemas comuns

| Sintoma | Causa |
|---|---|
| O botão do Google avisa que o login "ainda não está disponível nesta versão" | Chaves `EXPO_PUBLIC_GOOGLE_*` vazias, ou o app está no Expo Go |
| Android: "não está liberado para esta versão do app (código 10)" (`DEVELOPER_ERROR`) | Falta no Google Cloud um cliente Android com o package e o SHA-1 que assinou o build. Instalado pela Play (inclusive teste interno), vale o SHA-1 da **chave de assinatura do app** no Play Console, não o do EAS |
| iOS: o Google fecha na hora | Falta o esquema de URL, ou o build é anterior à configuração |
| API: `invalid_identity_token` | `ZEEN_GOOGLE_WEB_CLIENT_ID` ou `ZEEN_GOOGLE_IOS_CLIENT_ID` vazio ou diferente do app |
| "Acesso bloqueado: app em teste" | O e-mail não está nos usuários de teste |
| A Apple não manda nome e e-mail | É normal depois do 1º login. Para testar do zero: Ajustes → [seu nome] → Iniciar sessão com a Apple → Fantasy BR → Parar de usar |
