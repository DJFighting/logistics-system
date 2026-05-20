import Mock from 'mockjs'

const vehicleTypes = ['厢式货车', '平板车', '冷藏车', '危险品运输车', '散装水泥车']
const vehicleStatuses = ['正常', '维修中', '停用']

// 车辆数据
const vehicles = Mock.mock({
  'list|20': [
    {
      'id|+1': 1,
      'plateNumber': /[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤川青藏琼宁][A-Z][0-9A-Z]{5}/,
      'vehicleType|1': vehicleTypes,
      'brand': '@ctitle(2,4)',
      'capacity|1-50': 10,
      'status|1': vehicleStatuses,
      'driverName': '@cname',
      'driverId|+1': 1,
      'purchaseDate': '@date("yyyy-MM-dd")',
      'insuranceExpiry': '@date("yyyy-MM-dd")',
      'annualInspectionDate': '@date("yyyy-MM-dd")',
      'remark': '@csentence(0,20)'
    }
  ]
}).list

// 驾驶员数据
const drivers = Mock.mock({
  'list|15': [
    {
      'id|+1': 1,
      'name': '@cname',
      'idCard': /[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[0-9Xx]/,
      'phone': /1[3-9]\d{9}/,
      'licenseType|1': ['A1', 'A2', 'B1', 'B2', 'C1'],
      'licenseExpiry': '@date("yyyy-MM-dd")',
      'drivingAge|1-30': 5,
      'status|1': ['在职', '离职', '休假'],
      'address': '@county(true)',
      'entryDate': '@date("yyyy-MM-dd")',
      'remark': ''
    }
  ]
}).list

let vehicleIdCounter = vehicles.length + 1
let driverIdCounter = drivers.length + 1

// 车辆管理接口
Mock.mock('/api/vehicles', 'get', () => ({
  code: 200,
  data: { list: vehicles, total: vehicles.length }
}))

Mock.mock('/api/vehicles', 'post', (options: { body: string }) => {
  const data = JSON.parse(options.body)
  const newVehicle = { ...data, id: vehicleIdCounter++ }
  vehicles.push(newVehicle)
  return { code: 200, message: '添加成功', data: newVehicle }
})

Mock.mock(/\/api\/vehicles\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.split('/').pop() || '0')
  const data = JSON.parse(options.body)
  const idx = vehicles.findIndex((v: { id: number }) => v.id === id)
  if (idx > -1) {
    vehicles[idx] = { ...vehicles[idx], ...data }
    return { code: 200, message: '更新成功', data: vehicles[idx] }
  }
  return { code: 404, message: '车辆不存在' }
})

Mock.mock(/\/api\/vehicles\/\d+/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.split('/').pop() || '0')
  const idx = vehicles.findIndex((v: { id: number }) => v.id === id)
  if (idx > -1) {
    vehicles.splice(idx, 1)
    return { code: 200, message: '删除成功' }
  }
  return { code: 404, message: '车辆不存在' }
})

// 驾驶员管理接口
Mock.mock('/api/drivers', 'get', () => ({
  code: 200,
  data: { list: drivers, total: drivers.length }
}))

Mock.mock('/api/drivers', 'post', (options: { body: string }) => {
  const data = JSON.parse(options.body)
  const newDriver = { ...data, id: driverIdCounter++ }
  drivers.push(newDriver)
  return { code: 200, message: '添加成功', data: newDriver }
})

Mock.mock(/\/api\/drivers\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.split('/').pop() || '0')
  const data = JSON.parse(options.body)
  const idx = drivers.findIndex((d: { id: number }) => d.id === id)
  if (idx > -1) {
    drivers[idx] = { ...drivers[idx], ...data }
    return { code: 200, message: '更新成功', data: drivers[idx] }
  }
  return { code: 404, message: '驾驶员不存在' }
})

Mock.mock(/\/api\/drivers\/\d+/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.split('/').pop() || '0')
  const idx = drivers.findIndex((d: { id: number }) => d.id === id)
  if (idx > -1) {
    drivers.splice(idx, 1)
    return { code: 200, message: '删除成功' }
  }
  return { code: 404, message: '驾驶员不存在' }
})

export { vehicles, drivers }
