<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/b9169e71-690e-47d7-8df4-0f1527d7abae

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Mapa simples do projeto

- **GitHub = código.** O projeto `ifaaluwo` está conectado ao repositório `Brasiliarep/ifaperfeito`. Enviar para `master` inicia o build e o deploy automático do Cloudflare Pages; se o build falhar, a versão não é publicada.
- **Cloudflare = site no ar + configurações do backend.** As chaves privadas ficam em **Configurações → Variáveis e segredos → Produção**. `GROQ_API_KEY`, `PAYPAL_SECRET` e `FIREBASE_SERVICE_ACCOUNT` devem ser do tipo **Segredo**. Os IDs públicos do PayPal e os IDs dos planos sandbox são variáveis de build; sem eles, o checkout fica desabilitado.
- **Firebase = login e usuários/planos.** O app continua usando Firebase Auth e o perfil no Firestore; nenhuma migração de autenticação ou banco foi feita.

### Configuração pública e rotina

A configuração web Firebase está em [src/config/firebasePublic.ts](./src/config/firebasePublic.ts), apontando para `ifa-oluwo`; esses valores são públicos do frontend, não secrets. Configure os valores públicos PayPal de sandbox nas variáveis de build do Cloudflare Pages, não em GitHub Secrets.

No dia a dia, basta enviar o código ao GitHub; o Cloudflare faz o build e publica automaticamente. O antigo workflow de deploy do GitHub Actions foi aposentado, então `CLOUDFLARE_API_TOKEN` não é mais necessário no GitHub. Não é necessário abrir Firebase Console ou PayPal Developer para uso normal — apenas para mudanças de configuração, provedores ou credenciais.
