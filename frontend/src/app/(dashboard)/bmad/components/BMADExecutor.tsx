'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, Circle, Loader2, Play } from 'lucide-react'
import { BMADMethodology } from '@/lib/types/bmad'
import { useModels } from '@/lib/hooks/use-models'
import { useToast } from '@/lib/hooks/use-toast'
import { transformationsApi } from '@/lib/api/transformations'
import { cn } from '@/lib/utils'

interface BMADExecutorProps {
  methodology: BMADMethodology
  onClose?: () => void
}

type PhaseStatus = 'pending' | 'running' | 'completed' | 'error'

interface PhaseState {
  status: PhaseStatus
  result?: string
  error?: string
}

export function BMADExecutor({ methodology, onClose }: BMADExecutorProps) {
  const [selectedModel, setSelectedModel] = useState<string>('')
  const [inputText, setInputText] = useState('')
  const [phases, setPhases] = useState<Record<string, PhaseState>>({
    build: { status: 'pending' },
    measure: { status: 'pending' },
    analyze: { status: 'pending' },
    deploy: { status: 'pending' },
  })
  const [isExecuting, setIsExecuting] = useState(false)
  const { data: models } = useModels()
  const { toast } = useToast()

  const phaseConfig = [
    { key: 'build', name: 'Build', icon: '🔨', content: methodology.build_phase },
    { key: 'measure', name: 'Measure', icon: '📊', content: methodology.measure_phase },
    { key: 'analyze', name: 'Analyze', icon: '🔍', content: methodology.analyze_phase },
    { key: 'deploy', name: 'Deploy', icon: '🚀', content: methodology.deploy_phase },
  ]

  const handleExecute = async () => {
    if (!selectedModel) {
      toast({
        title: 'Error',
        description: '모델을 선택해주세요',
        variant: 'destructive',
      })
      return
    }

    if (!inputText.trim()) {
      toast({
        title: 'Error',
        description: '입력 텍스트를 입력해주세요',
        variant: 'destructive',
      })
      return
    }

    setIsExecuting(true)
    setPhases({
      build: { status: 'pending' },
      measure: { status: 'pending' },
      analyze: { status: 'pending' },
      deploy: { status: 'pending' },
    })

    // 각 단계를 순차적으로 실행
    const createdTransformationIds: string[] = []

    try {
      for (const phase of phaseConfig) {
        if (!phase.content) {
          setPhases((prev) => ({
            ...prev,
            [phase.key]: { status: 'pending' },
          }))
          continue
        }

        setPhases((prev) => ({
          ...prev,
          [phase.key]: { status: 'running' },
        }))

        try {
          // 각 BMAD 단계를 위한 임시 transformation 생성 (toast 없이)
          const tempTransformationName = `bmad-${methodology.id}-${phase.key}-${Date.now()}`
          const tempTransformation = await transformationsApi.create({
            name: tempTransformationName,
            title: `${methodology.name} - ${phase.name} 단계`,
            description: `${methodology.name}의 ${phase.name} 단계를 실행합니다.`,
            prompt: `${phase.content}\n\n입력 내용을 분석하고 ${phase.name} 단계를 수행하세요:\n\n{input_text}`,
            apply_default: false,
          })

          createdTransformationIds.push(tempTransformation.id)

          // Transformation 실행
          const executeResult = await transformationsApi.execute({
            transformation_id: tempTransformation.id,
            input_text: inputText,
            model_id: selectedModel,
          })

          setPhases((prev) => ({
            ...prev,
            [phase.key]: { status: 'completed', result: executeResult.output },
          }))
        } catch (error: any) {
          setPhases((prev) => ({
            ...prev,
            [phase.key]: {
              status: 'error',
              error: error?.response?.data?.detail || error?.message || '실행 중 오류가 발생했습니다',
            },
          }))
        }
      }
    } finally {
      // 생성한 임시 transformation 정리 (toast 없이)
      for (const transformationId of createdTransformationIds) {
        try {
          await transformationsApi.delete(transformationId)
        } catch (error) {
          // 삭제 실패는 무시 (이미 실행 완료되었으므로)
          console.warn(`Failed to delete temporary transformation ${transformationId}:`, error)
        }
      }
    }

    setIsExecuting(false)
    toast({
      title: 'Success',
      description: 'BMAD 방법론 실행이 완료되었습니다',
    })
  }

  const allPhasesCompleted = phaseConfig.every(
    (phase) => phases[phase.key]?.status === 'completed' || !phase.content
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{methodology.name} 실행</CardTitle>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              닫기
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="model-select">모델 선택 *</Label>
          <Select value={selectedModel} onValueChange={setSelectedModel}>
            <SelectTrigger id="model-select">
              <SelectValue placeholder="모델을 선택하세요..." />
            </SelectTrigger>
            <SelectContent>
              {models
                ?.filter((m) => m.type === 'language')
                .map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    {model.name} ({model.provider})
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="input-text">입력 텍스트 *</Label>
          <Textarea
            id="input-text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="BMAD 방법론을 적용할 텍스트를 입력하세요..."
            rows={6}
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>BMAD 단계 진행 상황</Label>
            <Button
              onClick={handleExecute}
              disabled={isExecuting || !selectedModel || !inputText.trim()}
            >
              {isExecuting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  실행 중...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  실행
                </>
              )}
            </Button>
          </div>

          <div className="space-y-3">
            {phaseConfig.map((phase) => {
              const phaseState = phases[phase.key]
              const hasContent = !!phase.content

              if (!hasContent) {
                return null
              }

              return (
                <div key={phase.key} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    {phaseState?.status === 'completed' ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : phaseState?.status === 'running' ? (
                      <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
                    ) : phaseState?.status === 'error' ? (
                      <Circle className="h-5 w-5 text-red-500" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground" />
                    )}
                    <span className="font-medium">
                      {phase.icon} {phase.name}
                    </span>
                    <Badge
                      variant={
                        phaseState?.status === 'completed'
                          ? 'default'
                          : phaseState?.status === 'error'
                          ? 'destructive'
                          : 'secondary'
                      }
                    >
                      {phaseState?.status === 'completed'
                        ? '완료'
                        : phaseState?.status === 'running'
                        ? '실행 중'
                        : phaseState?.status === 'error'
                        ? '오류'
                        : '대기'}
                    </Badge>
                  </div>

                  {phaseState?.result && (
                    <div className="mt-2 p-3 bg-muted rounded-md">
                      <p className="text-sm whitespace-pre-wrap">{phaseState.result}</p>
                    </div>
                  )}

                  {phaseState?.error && (
                    <div className="mt-2 p-3 bg-red-50 dark:bg-red-950 rounded-md">
                      <p className="text-sm text-red-600 dark:text-red-400">{phaseState.error}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {allPhasesCompleted && (
            <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
              <p className="text-sm font-medium text-green-800 dark:text-green-200">
                ✅ 모든 BMAD 단계가 완료되었습니다!
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

