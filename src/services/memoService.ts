import { supabase } from '@/lib/supabaseClient'
import { Memo, MemoFormData } from '@/types/memo'

// Supabase row 타입
interface MemoRow {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  created_at: string
  updated_at: string
}

// MemoRow를 Memo로 변환
const rowToMemo = (row: MemoRow): Memo => ({
  id: row.id,
  title: row.title,
  content: row.content,
  category: row.category,
  tags: row.tags || [],
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

// Memo를 MemoRow로 변환
const memoToRow = (memo: Memo | MemoFormData & { id?: string; createdAt?: string; updatedAt?: string }): Partial<MemoRow> => ({
  title: memo.title,
  content: memo.content,
  category: memo.category,
  tags: memo.tags || [],
})

export const memoService = {
  // 모든 메모 가져오기
  async getAllMemos(): Promise<Memo[]> {
    const { data, error } = await supabase
      .from('memos')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching memos:', error)
      throw error
    }

    return data.map(rowToMemo)
  },

  // 메모 생성
  async createMemo(formData: MemoFormData): Promise<Memo> {
    const { data, error } = await supabase
      .from('memos')
      .insert(memoToRow(formData))
      .select()
      .single()

    if (error) {
      console.error('Error creating memo:', error)
      throw error
    }

    return rowToMemo(data)
  },

  // 메모 업데이트
  async updateMemo(id: string, formData: MemoFormData): Promise<Memo> {
    const { data, error } = await supabase
      .from('memos')
      .update(memoToRow(formData))
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating memo:', error)
      throw error
    }

    return rowToMemo(data)
  },

  // 메모 삭제
  async deleteMemo(id: string): Promise<void> {
    const { error } = await supabase.from('memos').delete().eq('id', id)

    if (error) {
      console.error('Error deleting memo:', error)
      throw error
    }
  },

  // 특정 메모 가져오기
  async getMemoById(id: string): Promise<Memo | null> {
    const { data, error } = await supabase
      .from('memos')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // Not found
        return null
      }
      console.error('Error fetching memo:', error)
      throw error
    }

    return rowToMemo(data)
  },

  // 메모 검색
  async searchMemos(query: string): Promise<Memo[]> {
    const lowercaseQuery = `%${query.toLowerCase()}%`

    const { data, error } = await supabase
      .from('memos')
      .select('*')
      .or(`title.ilike.${lowercaseQuery},content.ilike.${lowercaseQuery}`)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error searching memos:', error)
      throw error
    }

    // 태그 검색은 클라이언트 사이드에서 필터링
    const filtered = data.filter(row => {
      if (row.tags && Array.isArray(row.tags)) {
        return row.tags.some(tag =>
          tag.toLowerCase().includes(query.toLowerCase())
        )
      }
      return true
    })

    return filtered.map(rowToMemo)
  },

  // 카테고리별 메모 필터링
  async getMemosByCategory(category: string): Promise<Memo[]> {
    if (category === 'all') {
      return this.getAllMemos()
    }

    const { data, error } = await supabase
      .from('memos')
      .select('*')
      .eq('category', category)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching memos by category:', error)
      throw error
    }

    return data.map(rowToMemo)
  },
}

