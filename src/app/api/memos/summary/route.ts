import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'
import { supabase } from '@/lib/supabaseClient'

export async function POST(request: NextRequest) {
  try {
    const { content, title, memoId } = await request.json()

    if (!content || !title || !memoId) {
      return NextResponse.json(
        { error: 'Content, title, and memoId are required' },
        { status: 400 }
      )
    }

    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured' },
        { status: 500 }
      )
    }

    const ai = new GoogleGenAI({ apiKey })

    // 메모 제목과 내용을 결합하여 요약 요청
    const prompt = `다음 메모를 간결하고 명확하게 요약해주세요. 핵심 내용만 2-3문장으로 정리해주세요.

제목: ${title}

내용:
${content}

요약:`

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-001',
      contents: prompt,
    })

    const summary = response.text

    // 요약을 데이터베이스에 저장 (upsert)
    const { error: dbError } = await supabase
      .from('memo_summaries')
      .upsert(
        {
          memo_id: memoId,
          summary: summary,
          provider: 'gemini',
          generated_at: new Date().toISOString(),
        },
        {
          onConflict: 'memo_id',
        }
      )

    if (dbError) {
      console.error('Error saving summary to database:', dbError)
      // 요약 생성은 성공했지만 DB 저장 실패 시에도 요약은 반환
    }

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('Error generating summary:', error)
    return NextResponse.json(
      { error: 'Failed to generate summary' },
      { status: 500 }
    )
  }
}

