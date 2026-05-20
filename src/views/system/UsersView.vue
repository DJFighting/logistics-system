<template>
  <div class="page-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="page-title"><el-icon><User /></el-icon> 用户管理</span>
        </div>
      </template>
      <el-table :data="users" stripe border v-loading="loading">
        <el-table-column type="index" label="#" width="50" />
        <el-table-column prop="username" label="用户名" width="130" />
        <el-table-column prop="realName" label="姓名" width="120" />
        <el-table-column prop="role" label="角色" width="130">
          <template #default="{ row }">
            <el-tag :type="roleTagType(row.role)" size="small">{{ roleNames[row.role] }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="角色说明" min-width="200">
          <template #default="{ row }">
            <span class="role-desc">{{ roleDesc[row.role] }}</span>
          </template>
        </el-table-column>
      </el-table>

      <el-alert
        title="演示账号密码均为：123456"
        type="info"
        :closable="false"
        style="margin-top: 16px;"
        show-icon
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getUsers } from '@/api/user'

const loading = ref(false)
const users = ref<{ id: number; username: string; realName: string; role: string }[]>([])

const roleNames: Record<string, string> = {
  admin: '管理员', dispatcher: '调度员', tender: '招投标专员', finance: '财务'
}

const roleDesc: Record<string, string> = {
  admin: '系统全部功能，可管理所有数据',
  dispatcher: '调度管理模块，可登记和修改车辆/驾驶员信息',
  tender: '招投标管理模块，可录入和编辑招标项目',
  finance: '财务汇总模块，只读查看运输和招投标汇总数据'
}

function roleTagType(role: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
    admin: '', dispatcher: 'success', tender: 'warning', finance: 'danger'
  }
  return map[role] || 'info'
}

onMounted(async () => {
  loading.value = true
  try {
    const res = await getUsers() as { data: typeof users.value }
    users.value = res.data
  } finally {
    loading.value = false
  }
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
.role-desc {
  font-size: 12px;
  color: #909399;
}
</style>
