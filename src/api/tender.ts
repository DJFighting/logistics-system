import request from '@/utils/request'

export const getTenders = () => request.get('/tenders')
export const addTender = (data: object) => request.post('/tenders', data)
export const updateTender = (id: number, data: object) => request.put(`/tenders/${id}`, data)
export const deleteTender = (id: number) => request.delete(`/tenders/${id}`)
