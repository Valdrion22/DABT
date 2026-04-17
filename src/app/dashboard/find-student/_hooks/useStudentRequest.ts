import { useMutation, useQueryClient } from '@tanstack/react-query'
import { findStudentService } from '@/lib/services/find-student.service'
import type { RequestReason, ExcuseFormInput } from '../_types'

interface SendRequestInput {
  studentId: string
  reason: RequestReason
  reasonCustom?: string
}

interface RequestActionInput {
  requestId: string
}

interface ExcuseInput extends RequestActionInput {
  excuse: ExcuseFormInput
}

// Bridge between domain ExcuseInput and service ExcuseInput
function toServiceExcuse(input: ExcuseInput) {
  return { requestId: input.requestId, excuse: input.excuse as unknown as Record<string, unknown> }
}

export function useStudentRequest() {
  const queryClient = useQueryClient()

  const sendRequestMutation = useMutation({
    mutationFn: (input: SendRequestInput) =>
      findStudentService.sendRequest({
        studentId: input.studentId,
        reason: input.reason,
        reasonCustom: input.reasonCustom,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-requests'] })
    },
  })

  const releaseMutation = useMutation({
    mutationFn: (input: RequestActionInput) =>
      findStudentService.releaseStudent(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-requests'] })
    },
  })

  const declineMutation = useMutation({
    mutationFn: (input: RequestActionInput) =>
      findStudentService.declineRequest(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-requests'] })
    },
  })

  const gotThemMutation = useMutation({
    mutationFn: (input: RequestActionInput) =>
      findStudentService.markGotThem(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-requests'] })
    },
  })

  const excuseMutation = useMutation({
    mutationFn: (input: ExcuseInput) =>
      findStudentService.saveExcuse(toServiceExcuse(input)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-requests'] })
    },
  })

  const cancelMutation = useMutation({
    mutationFn: (input: RequestActionInput) =>
      findStudentService.cancelRequest(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-requests'] })
    },
  })

  return {
    sendRequest: sendRequestMutation.mutateAsync,
    releaseStudent: releaseMutation.mutateAsync,
    declineRequest: declineMutation.mutateAsync,
    markGotThem: gotThemMutation.mutateAsync,
    saveExcuse: excuseMutation.mutateAsync,
    cancelRequest: cancelMutation.mutateAsync,
    isLoading:
      sendRequestMutation.isPending ||
      releaseMutation.isPending ||
      declineMutation.isPending ||
      gotThemMutation.isPending ||
      excuseMutation.isPending ||
      cancelMutation.isPending,
  }
}
