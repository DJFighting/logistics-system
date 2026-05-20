import Mock from 'mockjs'

// 月份运输汇总
const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

const transportMonthly = months.map((month, idx) => ({
  month,
  tripCount: Mock.mock('@integer(20, 150)'),
  totalMileage: Mock.mock('@integer(5000, 30000)'),
  freight: Mock.mock('@integer(50000, 500000)'),
  vehicleCount: Mock.mock('@integer(5, 20)'),
  driverCount: Mock.mock('@integer(5, 20)'),
  id: idx + 1
}))

// 招投标汇总
const tenderSummary = {
  totalProjects: 25,
  inProgress: 8,
  won: 10,
  lost: 5,
  withdrawn: 2,
  totalEstimatedAmount: Mock.mock('@integer(5000000, 50000000)'),
  totalWinAmount: Mock.mock('@integer(3000000, 30000000)'),
  totalDepositAmount: Mock.mock('@integer(500000, 3000000)'),
  depositPaid: 18,
  depositUnpaid: 5,
  depositRefunded: 2,
  winRate: '40%'
}

// 季度运输汇总
const transportQuarterly = [
  { quarter: 'Q1', tripCount: 0, freight: 0, mileage: 0 },
  { quarter: 'Q2', tripCount: 0, freight: 0, mileage: 0 },
  { quarter: 'Q3', tripCount: 0, freight: 0, mileage: 0 },
  { quarter: 'Q4', tripCount: 0, freight: 0, mileage: 0 }
]
transportMonthly.forEach((m, idx) => {
  const qIdx = Math.floor(idx / 3)
  transportQuarterly[qIdx].tripCount += m.tripCount
  transportQuarterly[qIdx].freight += m.freight
  transportQuarterly[qIdx].mileage += m.totalMileage
})

Mock.mock('/api/finance/transport/monthly', 'get', () => ({
  code: 200,
  data: transportMonthly
}))

Mock.mock('/api/finance/transport/quarterly', 'get', () => ({
  code: 200,
  data: transportQuarterly
}))

Mock.mock('/api/finance/tender/summary', 'get', () => ({
  code: 200,
  data: tenderSummary
}))

// 首页统计
Mock.mock('/api/dashboard/stats', 'get', () => ({
  code: 200,
  data: {
    vehicleCount: 20,
    driverCount: 15,
    monthlyTenderCount: Mock.mock('@integer(2, 8)'),
    pendingDepositCount: Mock.mock('@integer(1, 5)'),
    vehicleActiveCount: Mock.mock('@integer(10, 18)'),
    wonTenderCount: 10
  }
}))

export { transportMonthly, tenderSummary }
