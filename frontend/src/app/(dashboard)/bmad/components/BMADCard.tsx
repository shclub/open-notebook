'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Badge } from '@/components/ui/badge'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { ChevronDown, ChevronRight, Trash2, Play, Edit, CheckCircle2, Circle } from 'lucide-react'
import { BMADMethodology } from '@/lib/types/bmad'
import { useDeleteBMAD } from '@/lib/hooks/use-bmad'
import { cn } from '@/lib/utils'

interface BMADCardProps {
  methodology: BMADMethodology
  onExecute?: () => void
  onEdit?: () => void
}

export function BMADCard({ methodology, onExecute, onEdit }: BMADCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const deleteBMAD = useDeleteBMAD()

  const handleDelete = () => {
    deleteBMAD.mutate(methodology.id)
    setShowDeleteDialog(false)
  }

  const phases = [
    { name: 'Build', content: methodology.build_phase, icon: '🔨' },
    { name: 'Measure', content: methodology.measure_phase, icon: '📊' },
    { name: 'Analyze', content: methodology.analyze_phase, icon: '🔍' },
    { name: 'Deploy', content: methodology.deploy_phase, icon: '🚀' },
  ]

  return (
    <>
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <CollapsibleTrigger className="flex-1 text-left">
                <div className={cn('flex items-center gap-3', isExpanded ? 'mb-2' : '')}>
                  {isExpanded ? (
                    <ChevronDown className="h-5 w-5" />
                  ) : (
                    <ChevronRight className="h-5 w-5" />
                  )}
                  <div className="flex flex-col">
                    <span className="font-semibold">{methodology.name}</span>
                    {!isExpanded && methodology.description && (
                      <span className="text-sm text-muted-foreground">{methodology.description}</span>
                    )}
                  </div>
                  <Badge variant={methodology.status === 'active' ? 'default' : 'secondary'}>
                    {methodology.status}
                  </Badge>
                </div>
              </CollapsibleTrigger>

              <div className="flex items-center gap-2">
                {onExecute && (
                  <Button variant="outline" size="sm" onClick={onExecute}>
                    <Play className="h-4 w-4 mr-2" />
                    실행
                  </Button>
                )}
                {onEdit && (
                  <Button variant="outline" size="sm" onClick={onEdit}>
                    <Edit className="h-4 w-4 mr-2" />
                    편집
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:text-red-700"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>

          <CollapsibleContent>
            <CardContent className="space-y-4">
              {methodology.description && (
                <div>
                  <p className="text-sm text-muted-foreground">설명</p>
                  <p className="text-sm leading-6">{methodology.description}</p>
                </div>
              )}

              <div className="space-y-3">
                <p className="text-sm font-semibold">BMAD 단계</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {phases.map((phase) => (
                    <div key={phase.name} className="space-y-1">
                      <div className="flex items-center gap-2">
                        {phase.content ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <Circle className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className="text-sm font-medium">
                          {phase.icon} {phase.name}
                        </span>
                      </div>
                      {phase.content && (
                        <p className="text-sm text-muted-foreground ml-6">{phase.content}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {methodology.notebook_id && (
                <div>
                  <p className="text-sm text-muted-foreground">연관 노트북</p>
                  <p className="text-sm font-medium">{methodology.notebook_id}</p>
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="BMAD 방법론 삭제"
        description={`"${methodology.name}" 방법론을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`}
        confirmText="삭제"
        confirmVariant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteBMAD.isPending}
      />
    </>
  )
}

