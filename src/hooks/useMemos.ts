'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Memo, MemoFormData } from '@/types/memo'
import { memoService } from '@/services/memoService'

export const useMemos = () => {
  const [memos, setMemos] = useState<Memo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [generatingTags, setGeneratingTags] = useState(false)

  // 메모 로드
  useEffect(() => {
    const loadMemos = async () => {
      setLoading(true)
      setError(null)
      try {
        const loadedMemos = await memoService.getAllMemos()
        setMemos(loadedMemos)
      } catch (err) {
        console.error('Failed to load memos:', err)
        setError('메모를 불러오는데 실패했습니다.')
      } finally {
        setLoading(false)
      }
    }

    loadMemos()
  }, [])

  // 메모 생성
  const createMemo = useCallback(
    async (formData: MemoFormData): Promise<Memo> => {
      try {
        const newMemo = await memoService.createMemo(formData)
        setMemos(prev => [newMemo, ...prev])
        return newMemo
      } catch (err) {
        console.error('Failed to create memo:', err)
        throw err
      }
    },
    []
  )

  // 메모 업데이트
  const updateMemo = useCallback(
    async (id: string, formData: MemoFormData): Promise<void> => {
      try {
        const updatedMemo = await memoService.updateMemo(id, formData)
        setMemos(prev =>
          prev.map(memo => (memo.id === id ? updatedMemo : memo))
        )
      } catch (err) {
        console.error('Failed to update memo:', err)
        throw err
      }
    },
    []
  )

  // 메모 삭제
  const deleteMemo = useCallback(async (id: string): Promise<void> => {
    try {
      await memoService.deleteMemo(id)
      setMemos(prev => prev.filter(memo => memo.id !== id))
    } catch (err) {
      console.error('Failed to delete memo:', err)
      throw err
    }
  }, [])

  // 메모 검색
  const searchMemos = useCallback((query: string): void => {
    setSearchQuery(query)
  }, [])

  // 카테고리 필터링
  const filterByCategory = useCallback((category: string): void => {
    setSelectedCategory(category)
  }, [])

  // 특정 메모 가져오기
  const getMemoById = useCallback(
    async (id: string): Promise<Memo | null> => {
      // 먼저 로컬 상태에서 찾기
      const localMemo = memos.find(memo => memo.id === id)
      if (localMemo) {
        return localMemo
      }

      // 로컬에 없으면 서버에서 가져오기
      try {
        return await memoService.getMemoById(id)
      } catch (err) {
        console.error('Failed to get memo:', err)
        return null
      }
    },
    [memos]
  )

  // 필터링된 메모 목록
  const filteredMemos = useMemo(() => {
    let filtered = memos

    // 카테고리 필터링
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(memo => memo.category === selectedCategory)
    }

    // 검색 필터링
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        memo =>
          memo.title.toLowerCase().includes(query) ||
          memo.content.toLowerCase().includes(query) ||
          memo.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    return filtered
  }, [memos, selectedCategory, searchQuery])

  // AI 태그 생성
  const generateTags = useCallback(
    async (
      title: string,
      content: string,
      memoId?: string
    ): Promise<string[]> => {
      setGeneratingTags(true)
      try {
        const response = await fetch('/api/memos/tags', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title,
            content,
            memoId,
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || '태그 생성에 실패했습니다.')
        }

        const data = await response.json()
        
        // memoId가 있고 DB에 저장된 경우, 메모 목록 새로고침
        if (memoId) {
          const updatedMemos = await memoService.getAllMemos()
          setMemos(updatedMemos)
        }

        return data.tags || []
      } catch (err) {
        console.error('Failed to generate tags:', err)
        throw err
      } finally {
        setGeneratingTags(false)
      }
    },
    []
  )

  // 모든 메모 삭제
  const clearAllMemos = useCallback(async (): Promise<void> => {
    try {
      // 모든 메모를 하나씩 삭제
      const deletePromises = memos.map(memo => memoService.deleteMemo(memo.id))
      await Promise.all(deletePromises)
      setMemos([])
      setSearchQuery('')
      setSelectedCategory('all')
    } catch (err) {
      console.error('Failed to clear memos:', err)
      throw err
    }
  }, [memos])

  // 통계 정보
  const stats = useMemo(() => {
    const totalMemos = memos.length
    const categoryCounts = memos.reduce(
      (acc, memo) => {
        acc[memo.category] = (acc[memo.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: totalMemos,
      byCategory: categoryCounts,
      filtered: filteredMemos.length,
    }
  }, [memos, filteredMemos])

  return {
    // 상태
    memos: filteredMemos,
    allMemos: memos,
    loading,
    error,
    searchQuery,
    selectedCategory,
    stats,
    generatingTags,

    // 메모 CRUD
    createMemo,
    updateMemo,
    deleteMemo,
    getMemoById,

    // 필터링 & 검색
    searchMemos,
    filterByCategory,

    // AI 기능
    generateTags,

    // 유틸리티
    clearAllMemos,
  }
}
