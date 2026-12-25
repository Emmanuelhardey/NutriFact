# NutriFact

NutriFact helps people in Nigeria understand sugar-sweetened beverages (SSBs): how much sugar is in a drink, what it means for their health, and where the sugar tax stands.

**Live site:** https://nutrifact-35c98.web.app

## Features

- **Ask NutriFact:** a chat assistant for English, Yorùbá, Hausa and Igbo. Pidgin support is planned.
- **Colorful Sugar Meter:** sugar content of drinks checked from their pack labels, with an optional read-aloud.
- **Dashboard:** log your sugar intake against a daily limit.
- **NCD information:** learn about non-communicable diseases.
- **Community board:** share tips and progress, with an optional name.

## How it works

1. The website sends a question to a Gradio Space on Hugging Face (ZeroGPU).
2. `multilingual-e5-small` finds the most relevant records in the knowledge file.
3. [N-ATLaS](https://huggingface.co/NCAIR1/N-ATLaS) writes an answer from those records.

The model is not fine-tuned. Community posts are stored in Cloud Firestore.

**Built with:** React, TypeScript, Vite, Tailwind CSS, Firebase Hosting and Firestore, Gradio.

## Project structure

| Path | Contents |
|---|---|
| `src/` | Website code |
| `space/` | Gradio Space: `app.py`, `requirements.txt`, knowledge file |
| `notebooks/` | Kaggle notebook for testing N-ATLaS |
| `firestore.rules` | Database security rules |

## Run the website

You need [Node.js](https://nodejs.org) (LTS).

```bash
npm install
npm run dev
```

To use your own services, set `SPACE_ID` in `src/components/AiAssistantPage.tsx`, your Firebase config in `src/firebase.ts`, and your project ID in `.firebaserc`.

## Deploy

```bash
npm install -g firebase-tools
firebase login
npm run build
firebase deploy
```

## Set up the Space

1. Accept the N-ATLaS terms on Hugging Face.
2. Create a Gradio Space with ZeroGPU hardware.
3. Add a secret named `HF_TOKEN` with a read token.
4. Upload the files in `space/`.

## Limitations

- AI answers can be wrong. Check the pack label. This is not medical advice.
- Only a small set of drinks has been checked so far.
- The free GPU allowance limits how much the chat can be used each day.
- Community posts are not reviewed automatically.

## Attribution

N-ATLaS is an initiative of the Federal Ministry of Communications, Innovation and Digital Economy, and powered by Awarri Technologies. Its terms, including a limit on active users, apply to this project.

## Author

Emmanuel Durojaiye
