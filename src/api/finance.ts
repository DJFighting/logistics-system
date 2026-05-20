import request from '@/utils/request'

export const getTransportMonthly = () => request.get('/finance/transport/monthly')
export const getTransportQuarterly = () => request.get('/finance/transport/quarterly')
export const getTenderSummary = () => request.get('/finance/tender/summary')
export const getDashboardStats = () => request.get('/dashboard/stats')
