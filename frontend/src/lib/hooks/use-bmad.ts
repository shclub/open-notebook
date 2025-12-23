import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { bmadApi } from '@/lib/api/bmad'
import { useToast } from '@/lib/hooks/use-toast'
import {
  CreateBMADRequest,
  UpdateBMADRequest,
} from '@/lib/types/bmad'

// Add to QUERY_KEYS in query-client.ts
export const BMAD_QUERY_KEYS = {
  bmad: ['bmad'] as const,
  bmadMethodology: (id: string) => ['bmad', id] as const,
}

export function useBMAD() {
  return useQuery({
    queryKey: BMAD_QUERY_KEYS.bmad,
    queryFn: () => bmadApi.list(),
  })
}

export function useBMADMethodology(id?: string, options?: { enabled?: boolean }) {
  const methodologyId = id ?? ''
  return useQuery({
    queryKey: BMAD_QUERY_KEYS.bmadMethodology(methodologyId),
    queryFn: () => bmadApi.get(methodologyId),
    enabled: !!methodologyId && (options?.enabled ?? true),
  })
}

export function useCreateBMAD() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: CreateBMADRequest) => bmadApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BMAD_QUERY_KEYS.bmad })
      toast({
        title: 'Success',
        description: 'BMAD 방법론이 생성되었습니다',
      })
    },
    onError: (error: any) => {
      console.error('BMAD creation error:', error)
      const errorMessage = error?.response?.data?.detail || error?.message || 'BMAD 방법론 생성에 실패했습니다'
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      })
    },
  })
}

export function useUpdateBMAD() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateBMADRequest }) =>
      bmadApi.update(id, data),
    onSuccess: (_, { id, data }) => {
      queryClient.invalidateQueries({ queryKey: BMAD_QUERY_KEYS.bmad })
      queryClient.invalidateQueries({ queryKey: BMAD_QUERY_KEYS.bmadMethodology(id) })
      toast({
        title: 'Success',
        description: `BMAD 방법론 '${data.name || '방법론'}'이 저장되었습니다`,
      })
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error?.response?.data?.detail || 'BMAD 방법론 업데이트에 실패했습니다',
        variant: 'destructive',
      })
    },
  })
}

export function useDeleteBMAD() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (id: string) => bmadApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BMAD_QUERY_KEYS.bmad })
      toast({
        title: 'Success',
        description: 'BMAD 방법론이 삭제되었습니다',
      })
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error?.response?.data?.detail || 'BMAD 방법론 삭제에 실패했습니다',
        variant: 'destructive',
      })
    },
  })
}

