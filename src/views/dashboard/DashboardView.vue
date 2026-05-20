<template>
  <div class="dashboard">
    <div class="welcome-bar">
      <span class="welcome-text">
        欢迎回来，<strong>{{ userStore.userInfo?.realName }}</strong>
        <el-tag :type="roleTagType" size="small" style="margin-left: 8px;">{{ userStore.roleName }}</el-tag>
      </span>
      <span class="date-text">{{ currentDate }}</span>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stats-row">
      <el-col :xs="24" :sm="12" :lg="6" v-for="stat in stats" :key="stat.key">
        <el-card class="stat-card" :style="{ borderTop: `4px solid ${stat.color}` }" shadow="hover">
          <div class="stat-content">
            <div>
              <p class="stat-label">{{ stat.label }}</p>
              <p class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</p>
            </div>
            <div class="stat-icon" :style="{ background: stat.color + '20' }">
              <el-icon :size="28" :color="stat.color">
                <component :is="stat.icon" />
              </el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 近期招标 + 车辆状态 -->
    <el-row :gutter="16" style="margin-top: 16px;">
      <el-col :xs="24" :lg="14">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span><el-icon style="vertical-align: middle; margin-right: 4px;"><Document /></el-icon>近期招标项目</span>
              <el-button text type="primary" @click="$router.push('/tender/list')">查看全部</el-button>
            </div>
          </template>
          <el-table :data="recentTenders" stripe size="small" :loading="loading">
            <el-table-column prop="projectName" label="项目名称" min-width="150" show-overflow-tooltip />
            <el-table-column prop="bidOpenDate" label="开标日期" width="110" />
            <el-table-column prop="depositStatus" label="保证金" width="90">
              <template #default="{ row }">
                <el-tag :type="row.depositStatus === '已缴纳' ? 'success' : row.depositStatus === '未缴纳' ? 'danger' : 'info'" size="small">
                  {{ row.depositStatus }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="90">
              <template #default="{ row }">
                <el-tag :type="statusTagType(row.status)" size="small">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="10">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span><el-icon style="vertical-align: middle; margin-right: 4px;"><Van /></el-icon>车辆状态分布</span>
            </div>
          </template>
          <div class="vehicle-status-list">
            <div v-for="item in vehicleStatusStats" :key="item.label" class="status-item">
              <div class="status-left">
                <span class="status-dot" :style="{ background: item.color }"></span>
                <span class="status-name">{{ item.label }}</span>
              </div>
              <div class="status-bar-wrap">
                <div class="status-bar" :style="{ width: item.percent + '%', background: item.color }"></div>
              </div>
              <span class="status-count">{{ item.count }} 辆</span>
            </div>
          </div>
        </el-card>

        <el-card shadow="never" style="margin-top: 16px;">
          <template #header>
            <span><el-icon style="vertical-align: middle; margin-right: 4px;"><DataAnalysis /></el-icon>招投标概况</span>
          </template>
          <div class="tender-overview">
            <div v-for="item in tenderOverview" :key="item.label" class="overview-item">
              <span class="overview-value" :style="{ color: item.color }">{{ item.value }}</span>
              <span class="overview-label">{{ item.label }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getDashboardStats } from '@/api/finance'
import { getTenders } from '@/api/tender'
import { getVehicles } from '@/api/dispatch'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const loading = ref(false)

const currentDate = new Date().toLocaleDateString('zh-CN', {
  year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
})

const roleTagType = computed(() => {
  const map: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
    admin: '', dispatcher: 'success', tender: 'warning', finance: 'danger'
  }
  return map[userStore.role || ''] || 'info'
})

interface StatItem {
  key: string
  label: string
  value: number | string
  color: string
  icon: string
}

const statsData = ref<Record<string, number>>({})
const recentTenders = ref<Record<string, string>[]>([])
const vehicleStatusStats = ref<{ label: string; count: number; color: string; percent: number }[]>([])

const stats = computed<StatItem[]>(() => [
  { key: 'vehicleCount', label: '车辆总数', value: statsData.value.vehicleCount || 0, color: '#409eff', icon: 'Van' },
  { key: 'driverCount', label: '驾驶员总数', value: statsData.value.driverCount || 0, color: '#67c23a', icon: 'User' },
  { key: 'monthlyTenderCount', label: '本月招标项目', value: statsData.value.monthlyTenderCount || 0, color: '#e6a23c', icon: 'Document' },
  { key: 'pendingDepositCount', label: '待缴保证金', value: statsData.value.pendingDepositCount || 0, color: '#f56c6c', icon: 'Warning' }
])

const tenderOverview = computed(() => [
  { label: '进行中', value: 8, color: '#409eff' },
  { label: '已中标', value: 10, color: '#67c23a' },
  { label: '未中标', value: 5, color: '#f56c6c' },
  { label: '已撤标', value: 2, color: '#909399' }
])

function statusTagType(status: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
    '进行中': '',
    '中标': 'success',
    '未中标': 'danger',
    '已撤标': 'info'
  }
  return map[status] || 'info'
}

onMounted(async () => {
  loading.value = true
  try {
    const [statsRes, tendersRes, vehiclesRes] = await Promise.all([
      getDashboardStats() as Promise<{ data: Record<string, number> }>,
      getTenders() as Promise<{ data: { list: Record<string, string>[] } }>,
      getVehicles() as Promise<{ data: { list: Record<string, string>[] } }>
    ])
    statsData.value = statsRes.data
    recentTenders.value = tendersRes.data.list.slice(0, 6)

    // 车辆状态统计
    const vehicles = vehiclesRes.data.list
    const total = vehicles.length || 1
    const statusCounts: Record<string, number> = {}
    vehicles.forEach((v) => {
      const s = v.status || '正常'
      statusCounts[s] = (statusCounts[s] || 0) + 1
    })
    const colorMap: Record<string, string> = { '正常': '#67c23a', '维修中': '#e6a23c', '停用': '#f56c6c' }
    vehicleStatusStats.value = Object.entries(statusCounts).map(([label, count]) => ({
      label,
      count,
      color: colorMap[label] || '#909399',
      percent: Math.round((count / total) * 100)
    }))
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.welcome-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(90deg, #1a5276, #2e86c1);
  color: #fff;
  padding: 16px 24px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.welcome-text {
  font-size: 16px;
}

.date-text {
  font-size: 13px;
  opacity: 0.8;
}

.stats-row {
  margin-bottom: 0;
}

.stat-card {
  cursor: default;
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  line-height: 1;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.vehicle-status-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.status-left {
  width: 70px;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.status-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.status-name {
  font-size: 13px;
  color: #606266;
}

.status-bar-wrap {
  flex: 1;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.status-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s;
}

.status-count {
  width: 40px;
  text-align: right;
  font-size: 13px;
  color: #606266;
  flex-shrink: 0;
}

.tender-overview {
  display: flex;
  justify-content: space-around;
}

.overview-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.overview-value {
  font-size: 28px;
  font-weight: 700;
}

.overview-label {
  font-size: 12px;
  color: #909399;
}
</style>
