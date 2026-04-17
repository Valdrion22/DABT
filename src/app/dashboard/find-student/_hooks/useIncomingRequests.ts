import { useEffect, useState } from 'react'
import type { StudentRequest } from '../_types'

export function useIncomingRequests(teacherId: string) {
  const [requests, setRequests] = useState<StudentRequest[]>([])

  useEffect(() => {
    // Subscribe to realtime source (Supabase/Upstash integration point)
    // TODO: Implement channel subscription
    // const channel = `dabt:requests:teacher:${teacherId}`
    // const subscription = upstash.subscribe(channel, (message) => {
    //   const request = JSON.parse(message) as StudentRequest
    //   setRequests(prev => [...prev, request])
    // })
    //
    // return () => {
    //   subscription.unsubscribe()
    // }
    return undefined
  }, [teacherId])

  const removeRequest = (requestId: string) => {
    setRequests(prev => prev.filter(r => r.id !== requestId))
  }

  return {
    requests,
    removeRequest,
  }
}
