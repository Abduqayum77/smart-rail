# SmartRail React prototype

## Requirements
Node.js 18+ and npm.

## Run locally
```bash
npm install
npm run dev
```
Open the localhost URL printed by Vite (usually http://localhost:5173).

## Build for deployment
```bash
npm run build
npm run preview
```
Vite creates the production website in `dist/`.

## Deploy on Vercel
1. Push this folder to GitHub.
2. Import the repository in Vercel.
3. Framework preset: Vite.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Deploy.

Netlify uses the same build command and `dist` publish directory.

## Model limitation
`src/energyModel.js` is a transparent illustrative formula plus a simple speed search. It is not a trained machine-learning model. Results are simulated assumptions, not official Uzbekistan Railways data or operational recommendations. A genuine browser-based ML model can be added later using a model exported to JavaScript-compatible format, but it still requires appropriate training data and validation. Never use this prototype for live train control or safety decisions.


## Updated project cover
The app now opens with a project cover page. Select **Enter SmartRail** to open the dashboard. The dashboard includes expandable explanations under each input field. The maximum extra journey time is expressed as a percentage, matching the optimization logic.
