'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { BMADCard } from './BMADCard'
import { EmptyState } from '@/components/common/EmptyState'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Target } from 'lucide-react'
import { BMADMethodology } from '@/lib/types/bmad'
import { BMADEditorDialog } from './BMADEditorDialog'

interface BMADListProps {
  methodologies: BMADMethodology[] | undefined
  isLoading: boolean
  onExecute?: (methodology: BMADMethodology) => void
}

export function BMADList({ methodologies, isLoading, onExecute }: BMADListProps) {
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingMethodology, setEditingMethodology] = useState<BMADMethodology | undefined>()

  const handleOpenEditor = (methodology?: BMADMethodology) => {
    setEditingMethodology(methodology)
    setEditorOpen(true)
  }

  const handleTemplateSelect = (template: any) => {
    // 템플릿이 선택되면 폼에 자동으로 채워집니다 (BMADEditorDialog에서 처리)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!methodologies || methodologies.length === 0) {
    return (
      <>
        <EmptyState
          icon={Target}
          title="BMAD 방법론이 없습니다"
          description="첫 번째 BMAD 방법론을 생성하여 프로젝트를 체계적으로 관리하세요."
          action={
            <Button onClick={() => handleOpenEditor()}>
              <Plus className="h-4 w-4 mr-2" />
              새 BMAD 방법론 생성
            </Button>
          }
        />
        <BMADEditorDialog
          open={editorOpen}
          onOpenChange={(open) => {
            setEditorOpen(open)
            if (!open) {
              setEditingMethodology(undefined)
            }
          }}
          methodology={editingMethodology}
          onTemplateSelect={handleTemplateSelect}
        />
      </>
    )
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">BMAD 방법론</h2>
          <Button onClick={() => handleOpenEditor()}>
            <Plus className="h-4 w-4 mr-2" />
            새 방법론 생성
          </Button>
        </div>

        <div className="space-y-4">
          {methodologies.map((methodology) => (
            <BMADCard
              key={methodology.id}
              methodology={methodology}
              onExecute={onExecute ? () => onExecute(methodology) : undefined}
              onEdit={() => handleOpenEditor(methodology)}
            />
          ))}
        </div>
      </div>

      <BMADEditorDialog
        open={editorOpen}
        onOpenChange={(open) => {
          setEditorOpen(open)
          if (!open) {
            setEditingMethodology(undefined)
          }
        }}
        methodology={editingMethodology}
        onTemplateSelect={handleTemplateSelect}
      />
    </>
  )
}

