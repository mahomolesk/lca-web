"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Alert } from "@/components/ui/alert"

export default function TournamentParserPage() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] || null)
    setResult(null)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/tournament-parser/api", {
        method: "POST",
        body: formData,
      })
      if (!res.ok) throw new Error("Failed to parse tournament PDF")
      const data = await res.json()
      setResult(data)
    } catch (err: any) {
      setError(err.message || "Unknown error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto py-8 px-4">
      <Card className="p-6 flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-primary mb-2">Tournament PDF Parser</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="border rounded-md p-2"
            required
          />
          <Button type="submit" disabled={loading || !file} variant="primary">
            {loading ? "Parsing..." : "Upload & Parse"}
          </Button>
        </form>
        {error && <Alert variant="destructive">{error}</Alert>}
        {result && (
          <div className="mt-4">
            <h2 className="text-lg font-semibold mb-2">Parsed Tournament JSON</h2>
            <pre className="bg-muted p-2 rounded text-xs overflow-x-auto max-h-96 whitespace-pre-wrap">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </Card>
    </div>
  )
}
