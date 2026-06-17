# Recipe Archaeologist API

Vercel serverless API that uses **OpenAI Vision** (`gpt-4o`) to analyze food photos and return a full recipe breakdown for the Framer hackathon project **Recipe Archaeologist**.

## Endpoint

`POST /api/analyze-dish`

### Request body

```json
{
  "imageBase64": "<base64 string or data:image/jpeg;base64,...>"
}
```

### Success response (`200`)

```json
{
  "success": true,
  "data": {
    "dishName": "Chicken Tikka Masala",
    "confidence": 0.92,
    "cuisine": "Indian",
    "prepTime": "50 minutes",
    "difficulty": "Medium",
    "ingredients": [{ "name": "chicken breast", "amount": "500g" }],
    "recipeSteps": ["Marinate the chicken...", "Simmer the sauce..."],
    "shoppingList": ["chicken breast", "garam masala", "coconut milk"],
    "healthierVariation": {
      "summary": "Use Greek yogurt instead of cream.",
      "swaps": ["Replace heavy cream with Greek yogurt"]
    },
    "vegetarianVariation": {
      "summary": "Swap chicken for paneer or chickpeas.",
      "swaps": ["Use firm tofu or paneer"]
    },
    "budgetVariation": {
      "summary": "Use thighs and pantry spices.",
      "swaps": ["Chicken thighs instead of breast"]
    }
  }
}
```

### Error response

```json
{
  "error": "Missing field",
  "message": "imageBase64 is required in the request body"
}
```

## Local setup

```bash
cd recipe-archaeologist-api
npm install
cp .env.example .env
# Add your OpenAI API key to .env
npm run dev
```

Test locally:

```bash
curl -X POST http://localhost:3000/api/analyze-dish \
  -H "Content-Type: application/json" \
  -d '{"imageBase64":"'"$(base64 -i your-food-photo.jpg)"'"}'
```

## Deploy to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Add Recipe Archaeologist analyze-dish API"
git branch -M main
git remote add origin https://github.com/YOUR_USER/recipe-archaeologist-api.git
git push -u origin main
```

### 2. Import on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository
3. Framework preset: **Other**
4. Build command: leave empty (serverless functions only)
5. Output directory: leave default

### 3. Add environment variables

In **Project → Settings → Environment Variables**, add:

| Name | Value |
|------|-------|
| `OPENAI_API_KEY` | Your OpenAI API key |
| `OPENAI_MODEL` | `gpt-4o` (optional) |

Redeploy after saving env vars.

### 4. Verify production URL

Your API will be live at:

```
https://YOUR-PROJECT.vercel.app/api/analyze-dish
```

## Connect to Framer

See `framer/RecipeArchaeologist.tsx` for a ready-to-paste Code Component.

In Framer:

1. Open your project → **Assets** → **Code** → **+** → **New Code File**
2. Paste the component code
3. Set the `apiUrl` property to your Vercel deployment URL
4. Drag the component onto your canvas

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | OpenAI API key |
| `OPENAI_MODEL` | No | Vision model (default: `gpt-4o`) |

## Notes

- CORS is enabled for all origins (`*`) so Framer can call the API from the browser.
- Max function duration is 60 seconds (`vercel.json`).
- Images are sent as base64; keep photos under ~4 MB for best performance.
- The API never exposes your OpenAI key to the client — only your Vercel backend uses it.
