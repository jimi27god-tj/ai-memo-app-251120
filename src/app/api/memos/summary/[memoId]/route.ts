import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ memoId: string }> }
) {
  try {
    const { memoId } = await params

    if (!memoId) {
      return NextResponse.json(
        { error: 'Memo ID is required' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('memo_summaries')
      .select('summary, generated_at')
      .eq('memo_id', memoId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // Not found
        return NextResponse.json({ summary: null })
      }
      console.error('Error fetching summary:', error)
      return NextResponse.json(
        { error: 'Failed to fetch summary' },
        { status: 500 }
      )
    }

    return NextResponse.json({ summary: data.summary, generatedAt: data.generated_at })
  } catch (error) {
    console.error('Error in summary API:', error)
    return NextResponse.json(
      { error: 'Failed to fetch summary' },
      { status: 500 }
    )
  }
}

