import apiClient from './client'
import {
  BMADMethodology,
  CreateBMADRequest,
  UpdateBMADRequest,
} from '@/lib/types/bmad'

export const bmadApi = {
  list: async () => {
    const response = await apiClient.get<BMADMethodology[]>('/bmad')
    return response.data
  },

  get: async (id: string) => {
    const response = await apiClient.get<BMADMethodology>(`/bmad/${id}`)
    return response.data
  },

  create: async (data: CreateBMADRequest) => {
    const response = await apiClient.post<BMADMethodology>('/bmad', data)
    return response.data
  },

  update: async (id: string, data: UpdateBMADRequest) => {
    const response = await apiClient.put<BMADMethodology>(`/bmad/${id}`, data)
    return response.data
  },

  delete: async (id: string) => {
    await apiClient.delete(`/bmad/${id}`)
  },
}

