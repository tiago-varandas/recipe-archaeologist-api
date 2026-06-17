import { addPropertyControls, ControlType } from "framer"
import { useState } from "react"

type Result = {
  dish: string
  confidence: number
  cuisine: string
  ingredients: string[]
  steps: string[]
  originStory: string
}

export default function RecipeArchaeologist({ apiUrl }: { apiUrl: string }) {
  const [imageUrl, setImageUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)

  async function analyze() {
    if (!imageUrl.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch(`${apiUrl.replace(/\/$/, "")}/api/analyze-dish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: imageUrl.trim() }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Request failed")
      setResult(json)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ fontFamily: "Inter, sans-serif", maxWidth: 480, padding: 24 }}>
      <h2 style={{ margin: "0 0 12px" }}>Recipe Archaeologist</h2>
      <input
        type="url"
        placeholder="Paste public image URL"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
        style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #ccc", marginBottom: 12 }}
      />
      <button
        onClick={analyze}
        disabled={loading || !imageUrl.trim()}
        style={{ width: "100%", padding: 12, borderRadius: 8, border: "none", background: "#E85D04", color: "#fff", fontWeight: 600 }}
      >
        {loading ? "Analyzing…" : "Analyze dish"}
      </button>

      {error && <p style={{ color: "red", marginTop: 12 }}>{error}</p>}

      {result && (
        <div style={{ marginTop: 20, fontSize: 14, lineHeight: 1.5 }}>
          <h3 style={{ margin: "0 0 4px" }}>{result.dish}</h3>
          <p style={{ color: "#666", margin: "0 0 12px" }}>
            {result.cuisine} · {Math.round(result.confidence * 100)}% confidence
          </p>
          <p style={{ fontStyle: "italic" }}>{result.originStory}</p>
          <strong>Ingredients</strong>
          <ul>{result.ingredients.map((i, n) => <li key={n}>{i}</li>)}</ul>
          <strong>Steps</strong>
          <ol>{result.steps.map((s, n) => <li key={n}>{s}</li>)}</ol>
        </div>
      )}
    </div>
  )
}

addPropertyControls(RecipeArchaeologist, {
  apiUrl: {
    type: ControlType.String,
    title: "API URL",
    defaultValue: "https://your-project.vercel.app",
  },
})
