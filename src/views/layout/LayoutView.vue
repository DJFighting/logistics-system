<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapsed ? '64px' : '220px'" class="sidebar">
      <div class="sidebar-logo">
        <el-icon size="24" color="#fff"><Van /></el-icon>
        <span v-if="!isCollapsed" class="logo-text">物流管理系统</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        background-color="#1a3a5c"
        text-color="#c0cfe0"
        active-text-color="#fff"
        :collapse="isCollapsed"
        :collapse-transition="false"
        router
        class="sidebar-menu"
      >
        <template v-for="route in menuRoutes" :key="route.path">
          <!-- 有子菜单 -->
          <el-sub-menu v-if="route.children && route.children.length > 1" :index="route.path">
            <template #title>
              <el-icon><component :is="route.meta?.icon" /></el-icon>
              <span>{{ route.meta?.title }}</span>
            </template>
            <el-menu-item
              v-for="child in route.children"
              :key="child.path"
              :index="`/${route.path}/${child.path}`"
            >
              {{ child.meta?.title }}
            </el-menu-item>
          </el-sub-menu>
          <!-- 直接跳转 -->
          <el-menu-item v-else :index="`/${route.path}`">
            <el-icon><component :is="route.meta?.icon" /></el-icon>
            <template #title>{{ route.meta?.title }}</template>
          </el-menu-item>
        </template>
      </el-menu>
    </el-aside>

    <!-- 主内容区 -->
    <el-container>
      <!-- 顶栏 -->
      <el-header class="header">
        <div class="header-left">
          <el-icon
            size="20"
            class="collapse-btn"
            @click="isCollapsed = !isCollapsed"
          >
            <Fold v-if="!isCollapsed" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentMenu">{{ currentMenu }}</el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentSubMenu">{{ currentSubMenu }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-tag :type="roleTagType" class="role-tag">{{ userStore.roleName }}</el-tag>
          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <el-avatar size="small" :style="{ background: '#2e86c1' }">
                {{ userStore.userInfo?.realName?.charAt(0) }}
              </el-avatar>
              <span class="username">{{ userStore.userInfo?.realName }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 内容 -->
      <el-main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import type { UserRole } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const isCollapsed = ref(false)

// 根据角色过滤菜单
const allMenus = [
  { path: 'dashboard', meta: { title: '首页', icon: 'House', roles: ['admin', 'dispatcher', 'tender', 'finance'] }, children: [] },
  {
    path: 'dispatch', meta: { title: '调度管理', icon: 'Van', roles: ['admin', 'dispatcher'] },
    children: [
      { path: 'vehicle', meta: { title: '车辆管理' } },
      { path: 'driver', meta: { title: '驾驶员管理' } }
    ]
  },
  {
    path: 'tender', meta: { title: '招投标管理', icon: 'Document', roles: ['admin', 'tender', 'finance'] },
    children: [
      { path: 'list', meta: { title: '招标项目' } }
    ]
  },
  {
    path: 'finance', meta: { title: '财务汇总', icon: 'DataAnalysis', roles: ['admin', 'finance'] },
    children: [
      { path: 'transport', meta: { title: '运输业务汇总' } },
      { path: 'tender', meta: { title: '招投标业务汇总' } }
    ]
  },
  {
    path: 'system', meta: { title: '系统管理', icon: 'Setting', roles: ['admin'] },
    children: [
      { path: 'users', meta: { title: '用户管理' } }
    ]
  }
]

const menuRoutes = computed(() => {
  const r = userStore.role as UserRole
  return allMenus.filter(m => m.meta.roles.includes(r))
})

const activeMenu = computed(() => route.path)

const currentMenu = computed(() => {
  const parts = route.path.split('/').filter(Boolean)
  if (parts.length === 0) return ''
  const menu = allMenus.find(m => m.path === parts[0])
  return menu?.meta?.title || ''
})

const currentSubMenu = computed(() => {
  const parts = route.path.split('/').filter(Boolean)
  if (parts.length < 2) return ''
  const menu = allMenus.find(m => m.path === parts[0])
  const sub = menu?.children?.find((c: { path: string }) => c.path === parts[1])
  return sub?.meta?.title || ''
})

const roleTagType = computed(() => {
  const map: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
    admin: '',
    dispatcher: 'success',
    tender: 'warning',
    finance: 'danger'
  }
  return map[userStore.role || 'finance'] || 'info'
})

async function handleCommand(cmd: string) {
  if (cmd === 'logout') {
    await ElMessageBox.confirm('确认退出登录？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    userStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  background-color: #1a3a5c;
  transition: width 0.3s;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.sidebar-logo {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 10px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  flex-shrink: 0;
}

.logo-text {
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
  overflow-y: auto;
  overflow-x: hidden;
}

.sidebar-menu:deep(.el-menu-item.is-active) {
  background-color: #2e86c1 !important;
  border-radius: 6px;
  margin: 2px 8px;
}

.sidebar-menu:deep(.el-menu-item:hover) {
  background-color: rgba(46, 134, 193, 0.4) !important;
}

.header {
  background: #fff;
  border-bottom: 1px solid #e8ecef;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 60px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.collapse-btn {
  cursor: pointer;
  color: #606266;
}

.collapse-btn:hover {
  color: #409eff;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.role-tag {
  font-size: 12px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: background 0.2s;
}

.user-info:hover {
  background: #f5f7fa;
}

.username {
  font-size: 14px;
  color: #303133;
}

.main-content {
  background: #f0f2f5;
  overflow-y: auto;
  padding: 20px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
