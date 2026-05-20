<template>
  <div class="page-container">
    <!-- 统计卡片 -->
    <el-row :gutter="16" style="margin-bottom: 16px;">
      <el-col :span="6" v-for="card in overviewCards" :key="card.label">
        <el-card shadow="hover" :style="{ borderTop: `4px solid ${card.color}` }">
          <div class="overview-card">
            <div>
              <p class="ov-label">{{ card.label }}</p>
              <p class="ov-value" :style="{ color: card.color }">{{ card.value }}</p>
            </div>
            <el-icon :size="36" :color="card.color + '60'">
              <component :is="card.icon" />
            </el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <!-- 项目状态分布 -->
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span class="page-title"><el-icon><PieChart /></el-icon> 项目状态分布</span>
          </template>
          <div class="pie-container">
            <div class="pie-chart">
              <svg viewBox="0 0 200 200" width="180" height="180">
                <g transform="translate(100, 100)">
                  <path
                    v-for="(seg, idx) in pieSegments"
                    :key="idx"
                    :d="seg.d"
                    :fill="seg.color"
                    :opacity="0.85"
                  />
                </g>
              </svg>
            </div>
            <div class="pie-legend">
              <div v-for="item in statusDistribution" :key="item.label" class="legend-item">
                <span class="legend-dot" :style="{ background: item.color }"></span>
                <span class="legend-label">{{ item.label }}</span>
                <span class="legend-count">{{ item.count }} 项</span>
                <span class="legend-pct">{{ item.pct }}%</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 保证金汇总 -->
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span class="page-title"><el-icon><Coin /></el-icon> 保证金汇总</span>
          </template>
          <div v-loading="loading">
            <div class="deposit-stats">
              <div class="deposit-item" v-for="d in depositStats" :key="d.label">
                <div class="deposit-bar-wrap">
                  <div
                    class="deposit-bar"
                    :style="{ width: d.pct + '%', background: d.color }"
                  ></div>
                </div>
                <div class="deposit-info">
                  <span class="deposit-label">{{ d.label }}</span>
                  <span class="deposit-count" :style="{ color: d.color }">{{ d.count }} 项</span>
                </div>
              </div>
            </div>

            <el-divider />

            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="保证金总额">
                <span style="color: #e6a23c; font-weight: 700;">
                  {{ formatMoney(summaryData.totalDepositAmount) }} 元
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="预计总金额">
                {{ formatMoney(summaryData.totalEstimatedAmount) }} 元
              </el-descriptions-item>
              <el-descriptions-item label="中标总金额">
                <span style="color: #67c23a; font-weight: 700;">
                  {{ formatMoney(summaryData.totalWinAmount) }} 元
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="综合中标率">
                <el-tag type="success">{{ summaryData.winRate }}</el-tag>
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getTenderSummary } from '@/api/finance'

const loading = ref(false)

interface SummaryData {
  totalProjects: number
  inProgress: number
  won: number
  lost: number
  withdrawn: number
  totalEstimatedAmount: number
  totalWinAmount: number
  totalDepositAmount: number
  depositPaid: number
  depositUnpaid: number
  depositRefunded: number
  winRate: string
}

const summaryData = ref<SummaryData>({
  totalProjects: 0,
  inProgress: 0,
  won: 0,
  lost: 0,
  withdrawn: 0,
  totalEstimatedAmount: 0,
  totalWinAmount: 0,
  totalDepositAmount: 0,
  depositPaid: 0,
  depositUnpaid: 0,
  depositRefunded: 0,
  winRate: '0%'
})

const overviewCards = computed(() => [
  { label: '总项目数', value: summaryData.value.totalProjects + ' 项', color: '#409eff', icon: 'Document' },
  { label: '中标项目', value: summaryData.value.won + ' 项', color: '#67c23a', icon: 'CircleCheck' },
  { label: '进行中项目', value: summaryData.value.inProgress + ' 项', color: '#e6a23c', icon: 'Loading' },
  { label: '中标率', value: summaryData.value.winRate, color: '#9b59b6', icon: 'TrendCharts' }
])

const statusDistribution = computed(() => {
  const total = summaryData.value.totalProjects || 1
  return [
    { label: '进行中', count: summaryData.value.inProgress, color: '#409eff', pct: Math.round(summaryData.value.inProgress / total * 100) },
    { label: '中标', count: summaryData.value.won, color: '#67c23a', pct: Math.round(summaryData.value.won / total * 100) },
    { label: '未中标', count: summaryData.value.lost, color: '#f56c6c', pct: Math.round(summaryData.value.lost / total * 100) },
    { label: '已撤标', count: summaryData.value.withdrawn, color: '#909399', pct: Math.round(summaryData.value.withdrawn / total * 100) }
  ]
})

const depositStats = computed(() => {
  const total = summaryData.value.totalProjects || 1
  return [
    { label: '已缴纳', count: summaryData.value.depositPaid, color: '#67c23a', pct: Math.round(summaryData.value.depositPaid / total * 100) },
    { label: '未缴纳', count: summaryData.value.depositUnpaid, color: '#f56c6c', pct: Math.round(summaryData.value.depositUnpaid / total * 100) },
    { label: '已退还', count: summaryData.value.depositRefunded, color: '#909399', pct: Math.round(summaryData.value.depositRefunded / total * 100) }
  ]
})

// 简单饼图计算
const pieSegments = computed(() => {
  const data = statusDistribution.value
  const total = data.reduce((s, i) => s + i.count, 0) || 1
  const segments: { d: string; color: string }[] = []
  let startAngle = -Math.PI / 2
  const r = 80
  data.forEach(item => {
    const angle = (item.count / total) * 2 * Math.PI
    const endAngle = startAngle + angle
    const x1 = r * Math.cos(startAngle)
    const y1 = r * Math.sin(startAngle)
    const x2 = r * Math.cos(endAngle)
    const y2 = r * Math.sin(endAngle)
    const large = angle > Math.PI ? 1 : 0
    segments.push({
      d: `M 0 0 L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`,
      color: item.color
    })
    startAngle = endAngle
  })
  return segments
})

function formatMoney(val: number) {
  return (val || 0).toLocaleString('zh-CN')
}

onMounted(async () => {
  loading.value = true
  try {
    const res = await getTenderSummary() as { data: SummaryData }
    summaryData.value = res.data
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.page-title {
  font-size: 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}

.overview-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ov-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.ov-value {
  font-size: 28px;
  font-weight: 700;
}

.pie-container {
  display: flex;
  align-items: center;
  gap: 24px;
}

.pie-legend {
  flex: 1;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 13px;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-label {
  flex: 1;
  color: #606266;
}

.legend-count {
  font-weight: 600;
}

.legend-pct {
  color: #909399;
  width: 40px;
  text-align: right;
}

.deposit-stats {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 16px;
}

.deposit-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.deposit-bar-wrap {
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.deposit-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s;
}

.deposit-info {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
}

.deposit-label {
  color: #606266;
}

.deposit-count {
  font-weight: 600;
}
</style>
