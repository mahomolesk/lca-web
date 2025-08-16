import { NextRequest, NextResponse } from "next/server"
import { parseTournamentText } from "@/lib/parsers/tournament-parser"
import PDFParser from "pdf2json"

// Add a module declaration for pdf2json to resolve type errors
declare module "pdf2json";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get("file")
    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 })
    }
    const arrayBuffer = await file.arrayBuffer()
    const pdfParser = new PDFParser()
    pdfParser.parseBuffer(Buffer.from(arrayBuffer))

    const text = await new Promise<string>((resolve, reject) => {
      // Add type annotations for pdf2json event handlers
      pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
        const textContent = pdfData.formImage.Pages.map((page: any) =>
          page.Texts.map((text: any) => decodeURIComponent(text.R[0].T)).join(" ")
        ).join(" ")
        resolve(textContent)
      })
      pdfParser.on("pdfParser_dataError", (err: any) => reject(err))
    })

    const parsed = await parseTournamentText(text)
    return NextResponse.json(parsed)
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to parse PDF" }, { status: 500 })
  }
}
