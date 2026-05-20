<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <div class="logo">
          <el-icon size="48" color="#409eff"><Van /></el-icon>
        </div>
        <h1 class="title">物流运输数据管理系统</h1>
        <p class="subtitle">Logistics Transport Management System</p>
      </div>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        class="login-form"
        @keyup.enter="handleLogin"
      >
        <el-form-item prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            size="large"
            :prefix-icon="User"
            clearable
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            :prefix-icon="Lock"
            show-password
            clearable
          />
        </el-form-item>

        <el-button
          type="primary"
          size="large"
          class="login-btn"
          :loading="loading"
          @click="handleLogin"
        >
          登 录
        </el-button>
      </el-form>

      <div class="account-tips">
        <p class="tips-title">演示账号</p>
        <div class="account-list">
          <el-tag
            v-for="acc in demoAccounts"
            :key="acc.username"
            class="account-tag"
            type="info"
            @click="fillAccount(acc)"
          >
            {{ acc.label }}：{{ acc.username }} / 123456
          </el-tag>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { login } from '@/api/user'
import { useUserStore } from '@/stores/user'
import type { UserInfo } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  username: 'admin',
  password: '123456'
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const demoAccounts = [
  { label: '管理员', username: 'admin' },
  { label: '调度员', username: 'dispatcher' },
  { label: '招投标', username: 'tender' },
  { label: '财务', username: 'finance' }
]

function fillAccount(acc: { label: string; username: string }) {
  form.username = acc.username
  form.password = '123456'
}

async function handleLogin() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      const res = await login(form) as { data: UserInfo }
      userStore.setUser(res.data)
      ElMessage.success('登录成功')
      router.push('/dashboard')
    } catch {
      // error handled in interceptor
    } finally {
      loading.value = false
    }
  })
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a5276 0%, #2e86c1 50%, #85c1e9 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-card {
  background: #fff;
  border-radius: 16px;
  padding: 48px 40px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.login-header {
  text-align: center;
  margin-bottom: 36px;
}

.logo {
  margin-bottom: 16px;
}

.title {
  font-size: 22px;
  font-weight: 700;
  color: #1a3a5c;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 12px;
  color: #909399;
  letter-spacing: 1px;
}

.login-form {
  margin-bottom: 24px;
}

.login-form :deep(.el-form-item) {
  margin-bottom: 20px;
}

.login-btn {
  width: 100%;
  height: 46px;
  font-size: 16px;
  letter-spacing: 4px;
  border-radius: 8px;
  background: linear-gradient(90deg, #2e86c1, #1a5276);
  border: none;
}

.login-btn:hover {
  background: linear-gradient(90deg, #1a5276, #2e86c1);
}

.account-tips {
  border-top: 1px solid #f0f0f0;
  padding-top: 20px;
}

.tips-title {
  font-size: 12px;
  color: #909399;
  margin-bottom: 12px;
  text-align: center;
}

.account-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.account-tag {
  cursor: pointer;
  font-size: 12px;
}

.account-tag:hover {
  background: #ecf5ff;
  border-color: #409eff;
  color: #409eff;
}
</style>
