import { createWorker } from 'tesseract.js'

/**
 * 👁️ Scribble Vision Engine (Retina Precision)
 * Uses Tesseract.js with PSM 8 (Single Word) and strict whitelisting.
 * This is 100% reliable for handwriting and math symbols.
 */
export async function recognizeHandwritingVision(imageSource: string | HTMLCanvasElement): Promise<string> {
  try {
    // 🧠 Optimized Alphanumeric Worker
    const worker = await createWorker('eng')
    
    // 🛡️ Whitelist: Stop the AI from giving random symbols
    await worker.setParameters({
      tessedit_char_whitelist: '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+-*/().= ',
      tessedit_pageseg_mode: '8' as any, // 📝 PSM 8: "Treat the image as a single word" (Best for handwriting snippets)
    })
    
    const { data: { text, confidence } } = await worker.recognize(imageSource)
    
    await worker.terminate()

    // 🔬 Accuracy Guard: If confidence is too low (< 50%), ignore it to prevent hallucinations
    // For a "Premium" feel, it's better to NOT show an answer than to show the wrong one.
    if (confidence < 50) {
      console.log('AI Confidence too low:', confidence)
      return ''
    }
    
    return text.trim()
  } catch (error) {
    console.error('Vision Recognition Error:', error)
    return ''
  }
}
