'use client'

import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCreateBMAD, useUpdateBMAD, useBMADMethodology } from '@/lib/hooks/use-bmad'
import { BMADMethodology, BMAD_TEMPLATES } from '@/lib/types/bmad'
import { useQueryClient } from '@tanstack/react-query'
import { BMAD_QUERY_KEYS } from '@/lib/hooks/use-bmad'
import { useNotebooks } from '@/lib/hooks/use-notebooks'

const bmadSchema = z.object({
  name: z.string().min(1, '이름은 필수입니다'),
  description: z.string().optional(),
  build_phase: z.string().optional().nullable(),
  measure_phase: z.string().optional().nullable(),
  analyze_phase: z.string().optional().nullable(),
  deploy_phase: z.string().optional().nullable(),
  status: z.string().optional(),
  notebook_id: z.string().optional().nullable(),
})

type BMADFormData = z.infer<typeof bmadSchema>

interface BMADEditorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  methodology?: BMADMethodology
  onTemplateSelect?: (template: typeof BMAD_TEMPLATES[0]) => void
}

export function BMADEditorDialog({ open, onOpenChange, methodology, onTemplateSelect }: BMADEditorDialogProps) {
  const isEditing = Boolean(methodology)
  const { data: fetchedMethodology, isLoading } = useBMADMethodology(methodology?.id ?? '', {
    enabled: open && Boolean(methodology?.id),
  })
  const createBMAD = useCreateBMAD()
  const updateBMAD = useUpdateBMAD()
  const queryClient = useQueryClient()
  const { data: notebooks, isLoading: notebooksLoading } = useNotebooks()

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<BMADFormData>({
    resolver: zodResolver(bmadSchema),
    defaultValues: {
      name: '',
      description: '',
      build_phase: null,
      measure_phase: null,
      analyze_phase: null,
      deploy_phase: null,
      status: 'active',
      notebook_id: null,
    },
  })

  useEffect(() => {
    if (!open) {
      reset({
        name: '',
        description: '',
        build_phase: null,
        measure_phase: null,
        analyze_phase: null,
        deploy_phase: null,
        status: 'active',
        notebook_id: null,
      })
      return
    }

    const source = fetchedMethodology ?? methodology
    reset({
      name: source?.name ?? '',
      description: source?.description ?? '',
      build_phase: source?.build_phase ?? null,
      measure_phase: source?.measure_phase ?? null,
      analyze_phase: source?.analyze_phase ?? null,
      deploy_phase: source?.deploy_phase ?? null,
      status: source?.status ?? 'active',
      notebook_id: source?.notebook_id ?? null,
    })
  }, [open, methodology, fetchedMethodology, reset])

  const handleTemplateSelect = (templateId: string) => {
    const template = BMAD_TEMPLATES.find((t) => t.id === templateId)
    if (template && onTemplateSelect) {
      onTemplateSelect(template)
      reset({
        ...watch(),
        build_phase: template.build_phase,
        measure_phase: template.measure_phase,
        analyze_phase: template.analyze_phase,
        deploy_phase: template.deploy_phase,
      })
    }
  }

  const onSubmit = async (data: BMADFormData) => {
    try {
      if (methodology) {
        await updateBMAD.mutateAsync({
          id: methodology.id,
          data: {
            name: data.name,
            description: data.description || undefined,
            build_phase: data.build_phase || null,
            measure_phase: data.measure_phase || null,
            analyze_phase: data.analyze_phase || null,
            deploy_phase: data.deploy_phase || null,
            status: data.status || 'active',
            notebook_id: data.notebook_id || null,
          },
        })
        queryClient.invalidateQueries({ queryKey: BMAD_QUERY_KEYS.bmadMethodology(methodology.id) })
      } else {
        const createData = {
          name: data.name,
          description: data.description || '',
          build_phase: data.build_phase || null,
          measure_phase: data.measure_phase || null,
          analyze_phase: data.analyze_phase || null,
          deploy_phase: data.deploy_phase || null,
          status: data.status || 'active',
          notebook_id: data.notebook_id || null,
        }
        console.log('Creating BMAD with data:', createData)
        await createBMAD.mutateAsync(createData)
      }

      reset()
      onOpenChange(false)
    } catch (error) {
      // Error is already handled by the mutation's onError callback
      console.error('Error submitting BMAD form:', error)
    }
  }

  const handleClose = () => {
    reset()
    onOpenChange(false)
  }

  const isSaving = methodology ? updateBMAD.isPending : createBMAD.isPending

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-4xl w-full max-h-[90vh] overflow-hidden p-0">
        <DialogTitle className="sr-only">
          {isEditing ? 'BMAD 방법론 편집' : 'BMAD 방법론 생성'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)} className="flex h-full flex-col">
          {isEditing && isLoading ? (
            <div className="flex-1 flex items-center justify-center py-10">
              <span className="text-sm text-muted-foreground">방법론 로딩 중…</span>
            </div>
          ) : (
            <>
              <div className="border-b px-6 py-4 space-y-4 overflow-y-auto max-h-[70vh]">
                {!isEditing && (
                  <div>
                    <Label htmlFor="template-select" className="text-sm font-medium">
                      템플릿 선택 (선택사항)
                    </Label>
                    <Select onValueChange={handleTemplateSelect}>
                      <SelectTrigger id="template-select">
                        <SelectValue placeholder="템플릿을 선택하세요..." />
                      </SelectTrigger>
                      <SelectContent>
                        {BMAD_TEMPLATES.map((template) => (
                          <SelectItem key={template.id} value={template.id}>
                            {template.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      템플릿을 선택하면 BMAD 단계가 자동으로 채워집니다.
                    </p>
                  </div>
                )}

                <div>
                  <Label htmlFor="bmad-name" className="text-sm font-medium">
                    이름 *
                  </Label>
                  <Controller
                    control={control}
                    name="name"
                    render={({ field }) => (
                      <Input
                        id="bmad-name"
                        {...field}
                        placeholder="예: 프로젝트 BMAD, 제품 개발 BMAD"
                      />
                    )}
                  />
                  {errors.name && (
                    <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="bmad-description" className="text-sm font-medium">
                    설명
                  </Label>
                  <Controller
                    control={control}
                    name="description"
                    render={({ field }) => (
                      <Textarea
                        id="bmad-description"
                        {...field}
                        placeholder="이 BMAD 방법론에 대한 설명을 입력하세요."
                        rows={2}
                      />
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="bmad-status" className="text-sm font-medium">
                      상태
                    </Label>
                    <Controller
                      control={control}
                      name="status"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger id="bmad-status">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">활성</SelectItem>
                            <SelectItem value="archived">보관됨</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>

                  <div>
                    <Label htmlFor="bmad-notebook" className="text-sm font-medium">
                      연관 노트북 (선택사항)
                    </Label>
                    <Controller
                      control={control}
                      name="notebook_id"
                      render={({ field }) => (
                        <Select
                          value={field.value || ''}
                          onValueChange={(value) => field.onChange(value || null)}
                        >
                          <SelectTrigger id="bmad-notebook">
                            <SelectValue placeholder="노트북 선택..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">없음</SelectItem>
                            {notebooksLoading ? (
                              <SelectItem value="" disabled>로딩 중...</SelectItem>
                            ) : (
                              notebooks?.map((notebook) => (
                                <SelectItem key={notebook.id} value={notebook.id}>
                                  {notebook.name}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t">
                  <p className="text-sm font-semibold">BMAD 단계</p>

                  <div>
                    <Label htmlFor="build-phase" className="text-sm font-medium">
                      🔨 Build (구축)
                    </Label>
                    <Controller
                      control={control}
                      name="build_phase"
                      render={({ field }) => (
                        <Textarea
                          id="build-phase"
                          {...field}
                          value={field.value || ''}
                          placeholder="구축 단계 내용을 입력하세요..."
                          rows={3}
                        />
                      )}
                    />
                  </div>

                  <div>
                    <Label htmlFor="measure-phase" className="text-sm font-medium">
                      📊 Measure (측정)
                    </Label>
                    <Controller
                      control={control}
                      name="measure_phase"
                      render={({ field }) => (
                        <Textarea
                          id="measure-phase"
                          {...field}
                          value={field.value || ''}
                          placeholder="측정 단계 내용을 입력하세요..."
                          rows={3}
                        />
                      )}
                    />
                  </div>

                  <div>
                    <Label htmlFor="analyze-phase" className="text-sm font-medium">
                      🔍 Analyze (분석)
                    </Label>
                    <Controller
                      control={control}
                      name="analyze_phase"
                      render={({ field }) => (
                        <Textarea
                          id="analyze-phase"
                          {...field}
                          value={field.value || ''}
                          placeholder="분석 단계 내용을 입력하세요..."
                          rows={3}
                        />
                      )}
                    />
                  </div>

                  <div>
                    <Label htmlFor="deploy-phase" className="text-sm font-medium">
                      🚀 Deploy (배포)
                    </Label>
                    <Controller
                      control={control}
                      name="deploy_phase"
                      render={({ field }) => (
                        <Textarea
                          id="deploy-phase"
                          {...field}
                          value={field.value || ''}
                          placeholder="배포 단계 내용을 입력하세요..."
                          rows={3}
                        />
                      )}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="border-t px-6 py-4 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              취소
            </Button>
            <Button type="submit" disabled={isSaving || (isEditing && isLoading)}>
              {isSaving
                ? isEditing ? '저장 중…' : '생성 중…'
                : isEditing
                  ? '저장'
                  : '생성'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

