import request from '@/utils/request'

export const getVehicles = () => request.get('/vehicles')
export const addVehicle = (data: object) => request.post('/vehicles', data)
export const updateVehicle = (id: number, data: object) => request.put(`/vehicles/${id}`, data)
export const deleteVehicle = (id: number) => request.delete(`/vehicles/${id}`)

export const getDrivers = () => request.get('/drivers')
export const addDriver = (data: object) => request.post('/drivers', data)
export const updateDriver = (id: number, data: object) => request.put(`/drivers/${id}`, data)
export const deleteDriver = (id: number) => request.delete(`/drivers/${id}`)
