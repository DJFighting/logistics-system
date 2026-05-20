import request from '@/utils/request'

export const login = (data: { username: string; password: string }) =>
  request.post('/login', data)

export const getUsers = () => request.get('/users')
