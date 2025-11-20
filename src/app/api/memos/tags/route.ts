import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'
import { supabase } from '@/lib/supabaseClient'

export async function POST(request: NextRequest) {
  try {
    const { content, title, memoId } = await request.json()

    if (!content || !title) {
      return NextResponse.json(
        { error: 'Content and title are required' },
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

    // 메모 제목과 내용을 기반으로 태그 생성 요청
    const prompt = `다음 메모의 내용을 분석하여 적절한 태그를 3-5개 생성해주세요. 태그는 한 단어 또는 짧은 구문으로, 메모의 핵심 키워드를 반영해야 합니다. 태그는 쉼표로 구분하여 나열해주세요. 태그만 출력하고 다른 설명은 포함하지 마세요.

제목: ${title}

내용:
${content}

태그:`

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-001',
      contents: prompt,
    })

    const tagsText = response.text.trim()
    
    // 태그 파싱 (쉼표로 구분, 공백 제거, 숫자나 특수문자 제거)
    const tags = tagsText
      .split(/[,，、\n]/) // 쉼표, 한글 쉼표, 일본어 쉼표, 줄바꿈으로 구분
      .map(tag => tag.trim().replace(/^[0-9.\-•·\s]+/, '').trim()) // 앞의 숫자나 불릿 제거
      .filter(tag => tag.length > 0 && tag.length <= 20) // 빈 태그와 너무 긴 태그 제거
      .slice(0, 5) // 최대 5개로 제한

    // memoId가 제공된 경우 데이터베이스에 저장
    if (memoId) {
      const { error: dbError } = await supabase
        .from('memos')
        .update({ tags: tags })
        .eq('id', memoId)

      if (dbError) {
        console.error('Error saving tags to database:', dbError)
        // 태그 생성은 성공했지만 DB 저장 실패 시에도 태그는 반환
      }
    }

    return NextResponse.json({ tags })
  } catch (error) {
    console.error('Error generating tags:', error)
    return NextResponse.json(
      { error: 'Failed to generate tags' },
      { status: 500 }
    )
  }
}

