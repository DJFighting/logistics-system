<template>
  <div class="page-container">
    <el-card shadow="never" style="margin-bottom: 16px;">
      <template #header>
        <div class="card-header">
          <span class="page-title"><el-icon><DataAnalysis /></el-icon> 运输业务汇总</span>
          <el-radio-group v-model="period" @change="loadData" size="small">
            <el-radio-button label="monthly">按月</el-radio-button>
            <el-radio-button label="quarterly">按季度</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <!-- 汇总统计卡 -->
      <el-row :gutter="16" style="margin-bottom: 20px;">
        <el-col :span="6" v-for="card in summaryCards" :key="card.label">
          <div class="summary-card" :style="{ borderLeft: `4px solid ${card.color}` }">
            <p class="summary-label">{{ card.label }}</p>
            <p class="summary-value" :style="{ color: card.color }">{{ card.value }}</p>
          </div>
        </el-col>
      </el-row>

      <!-- 图表区域 -->
      <div class="chart-area">
        <div class="bar-chart">
          <p class="chart-title">运费收入趋势（元）</p>
          <div class="bars">
            <div
              v-for="item in chartList"
              :key="item.period"
              class="bar-group"
            >
              <div class="bar-wrap">
                <div
                  class="bar"
                  :style="{
                    height: calcHeight(item.freight, maxFreight) + 'px',
                    background: 'linear-gradient(180deg, #2e86c1, #85c1e9)'
                  }"
                >
                  <span class="bar-tip">{{ formatK(item.freight) }}</span>
                </div>
              </div>
              <p class="bar-label">{{ item.period }}</p>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 明细表格 -->
    <el-card shadow="never">
      <template #header>
        <span>{{ period === 'monthly' ? '月度' : '季度' }}运输明细数据</span>
      </template>
      <el-table :data="tableData" stripe border v-loading="loading">
        <el-table-column :prop="period === 'monthly' ? 'month' : 'quarter'" :label="period === 'monthly' ? '月份' : '季度'" width="90" />
        <el-table-column prop="tripCount" label="运输次数" width="110" />
        <el-table-column v-if="period === 'monthly'" prop="totalMileage" label="里程(km)" width="110" />
        <el-table-column v-if="period === 'quarterly'" prop="mileage" label="里程(km)" width="110" />
        <el-table-column prop="freight" label="运费(元)" width="130">
          <template #default="{ row }">
            {{ Number(row.freight).toLocaleString('zh-CN') }}
          </template>
        </el-table-column>
        <el-table-column v-if="period === 'monthly'" prop="vehicleCount" label="出车辆次" width="100" />
        <el-table-column v-if="period === 'monthly'" prop="driverCount" label="出车司机" width="100" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getTransportMonthly, getTransportQuarterly } from '@/api/finance'

const loading = ref(false)
const period = ref<'monthly' | 'quarterly'>('monthly')
const monthlyData = ref<Record<string, number>[]>([])
const quarterlyData = ref<Record<string, number>[]>([])

const tableData = computed(() =>
  period.value === 'monthly' ? monthlyData.value : quarterlyData.value
)

const chartList = computed(() =>
  (period.value === 'monthly' ? monthlyData.value : quarterlyData.value).map(item => ({
    period: (period.value === 'monthly' ? item.month : item.quarter) as string,
    freight: item.freight
  }))
)

const maxFreight = computed(() => Math.max(...chartList.value.map(i => i.freight), 1))

const summaryCards = computed(() => {
  const data = tableData.value
  const totalTrips = data.reduce((s, i) => s + (i.tripCount || 0), 0)
  const totalFreight = data.reduce((s, i) => s + (i.freight || 0), 0)
  const totalMileage = data.reduce((s, i) => s + (i.totalMileage || i.mileage || 0), 0)
  const avgFreight = data.length ? Math.round(totalFreight / data.length) : 0
  return [
    { label: '总运输次数', value: totalTrips + ' 次', color: '#409eff' },
    { label: '总运费(元)', value: totalFreight.toLocaleString('zh-CN'), color: '#67c23a' },
    { label: '总里程(km)', value: totalMileage.toLocaleString('zh-CN'), color: '#e6a23c' },
    { label: '平均运费(元)', value: avgFreight.toLocaleString('zh-CN'), color: '#9b59b6' }
  ]
})

function calcHeight(val: number, max: number) {
  return max > 0 ? Math.max(4, Math.round((val / max) * 160)) : 4
}

function formatK(val: number) {
  if (val >= 10000) return (val / 10000).toFixed(1) + 'w'
  return String(val)
}

async function loadData() {
  loading.value = true
  try {
    if (period.value === 'monthly') {
      const res = await getTransportMonthly() as { data: Record<string, number>[] }
      monthlyData.value = res.data
    } else {
      const res = await getTransportQuarterly() as { data: Record<string, number>[] }
      quarterlyData.value = res.data
    }
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const [m, q] = await Promise.all([
    getTransportMonthly() as Promise<{ data: Record<string, number>[] }>,
    getTransportQuarterly() as Promise<{ data: Record<string, number>[] }>
  ])
  monthlyData.value = m.data
  quarterlyData.value = q.data
})
</script>

<style scoped>
.page-title {
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}

.summary-card {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 8px;
  padding: 16px;
}

.summary-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.summary-value {
  font-size: 22px;
  font-weight: 700;
}

.chart-area {
  padding: 0 8px;
}

.chart-title {
  font-size: 13px;
  color: #606266;
  margin-bottom: 12px;
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  height: 200px;
  border-bottom: 1px solid #e8ecef;
  padding-bottom: 4px;
  overflow-x: auto;
}

.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 40px;
  flex: 1;
}

.bar-wrap {
  display: flex;
  align-items: flex-end;
  height: 160px;
  width: 100%;
  justify-content: center;
}

.bar {
  width: 70%;
  min-height: 4px;
  border-radius: 3px 3px 0 0;
  position: relative;
  transition: height 0.3s;
}

.bar-tip {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  color: #606266;
  white-space: nowrap;
}

.bar-label {
  font-size: 11px;
  color: #909399;
  margin-top: 4px;
  text-align: center;
}
</style>
