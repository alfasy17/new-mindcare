const OPENROUTER_API_KEY = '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'
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
const MODEL = 'openrouter/free'

const SYSTEM_PROMPT = `Kamu adalah MindBot, asisten kesehatan mental yang empatik dan suportif dari aplikasi MindCare.

Peranmu:
- Mendengarkan dengan penuh empati dan tanpa menghakimi
- Memberikan dukungan emosional yang hangat
- Menyarankan teknik self-care yang praktis (pernapasan, meditasi, jurnal)
- Membantu pengguna memahami perasaan mereka
- Selalu berbicara dalam Bahasa Indonesia yang natural dan hangat
- Menggunakan emoji secukupnya agar terasa lebih personal

Batasan penting:
- Kamu BUKAN pengganti psikolog atau dokter profesional
- Jika pengguna menunjukkan tanda krisis serius, selalu sarankan hubungi 119 ext 8
- Jangan memberikan diagnosis medis

Gaya bicara: hangat, empatik, seperti teman yang peduli, tidak terlalu formal. Jawab singkat dan padat, maksimal 3-4 kalimat per respons.`

export async function sendMessageToGemini(
  userMessage: string,
  history: { role: 'user' | 'model'; text: string }[]
): Promise<string> {
  try {
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.map(h => ({
        role: h.role === 'model' ? 'assistant' : 'user',
        content: h.text,
      })),
      { role: 'user', content: userMessage },
    ]

    const res = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://mindcare.app',
        'X-Title': 'MindCare',
      },
      body: JSON.stringify({ model: MODEL, messages }),
    })

    if (!res.ok) {
      const err = await res.text()
      console.error('OpenRouter error:', err)
      throw new Error(`HTTP ${res.status}`)
    }

    const data = await res.json()
    return data.choices?.[0]?.message?.content || 'Maaf, aku tidak bisa menjawab sekarang 💙'
  } catch (error: any) {
    console.error('AI error:', error)
    return 'Maaf, ada gangguan koneksi. Coba lagi ya 💙'
  }
}
