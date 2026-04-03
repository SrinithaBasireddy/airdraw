import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { ink, width, height, language = 'en' } = await req.json()

    // 🌐 Verified "Universal" Digital Ink Payload
    const payload = {
      input_type: 0,
      requests: [
        {
          writing_guide: {
            writing_area_width: Math.round(width) || 1280,
            writing_area_height: Math.round(height) || 720,
          },
          ink: ink,
          language: language === 'und' ? 'und' : language,
        },
      ],
    }

    // 🚀 Robust Endpoint for Universal Ink (No `ime=` parameter, which is a legacy/blocked naming)
    const response = await fetch(
      'https://www.google.com/inputtools/request?itc=und-t-i0-handwriting&app=autodraw&cs=1&oe=UTF-8',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
        body: JSON.stringify(payload),
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Google API Error:', response.status, errorText)
      return NextResponse.json({ error: 'Recognition failed' }, { status: 500 })
    }

    const data = await response.json()
    console.log('AI Logic Handshake:', data[0])
    
    // Google API returns ["SUCCESS", [["candidates", ["word1", "word2"...]]]]
    if (data[0] === 'SUCCESS' && data[1]?.[0]?.[1]) {
      return NextResponse.json({ candidates: data[1][0][1] })
    }

    return NextResponse.json({ candidates: [] })
  } catch (error) {
    console.error('OCR Proxy Critical Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
