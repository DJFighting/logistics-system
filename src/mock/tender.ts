import Mock from 'mockjs'

const tenderStatuses = ['进行中', '中标', '未中标', '已撤标']
const depositStatuses = ['已缴纳', '未缴纳', '已退还']

const tenders = Mock.mock({
  'list|25': [
    {
      'id|+1': 1,
      'projectName': '@ctitle(5,15)采购项目',
      'projectCode': /HT2[0-9]{3}-[0-9]{4}/,
      'fileName': '@ctitle(4,10)招标文件',
      'fileUploader': '@cname',
      'fileDate': '@date("yyyy-MM-dd")',
      'registrationDeadline': '@date("yyyy-MM-dd")',
      'bidOpenDate': '@date("yyyy-MM-dd")',
      'estimatedAmount|100000-5000000': 100000,
      'depositAmount|10000-200000': 10000,
      'depositStatus|1': depositStatuses,
      'status|1': tenderStatuses,
      'winAmount|100000-5000000': 100000,
      'creator': '@cname',
      'createTime': '@datetime("yyyy-MM-dd HH:mm:ss")',
      'remark': '@csentence(0,30)',
      'followUpRecord': '@csentence(10,50)'
    }
  ]
}).list

let tenderIdCounter = tenders.length + 1

Mock.mock('/api/tenders', 'get', () => ({
  code: 200,
  data: { list: tenders, total: tenders.length }
}))

Mock.mock('/api/tenders', 'post', (options: { body: string }) => {
  const data = JSON.parse(options.body)
  const newTender = {
    ...data,
    id: tenderIdCounter++,
    createTime: new Date().toLocaleString()
  }
  tenders.push(newTender)
  return { code: 200, message: '添加成功', data: newTender }
})

Mock.mock(/\/api\/tenders\/\d+/, 'put', (options: { url: string; body: string }) => {
  const id = parseInt(options.url.split('/').pop() || '0')
  const data = JSON.parse(options.body)
  const idx = tenders.findIndex((t: { id: number }) => t.id === id)
  if (idx > -1) {
    tenders[idx] = { ...tenders[idx], ...data }
    return { code: 200, message: '更新成功', data: tenders[idx] }
  }
  return { code: 404, message: '记录不存在' }
})

Mock.mock(/\/api\/tenders\/\d+/, 'delete', (options: { url: string }) => {
  const id = parseInt(options.url.split('/').pop() || '0')
  const idx = tenders.findIndex((t: { id: number }) => t.id === id)
  if (idx > -1) {
    tenders.splice(idx, 1)
    return { code: 200, message: '删除成功' }
  }
  return { code: 404, message: '记录不存在' }
})

export { tenders }
