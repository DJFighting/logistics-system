import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/LoginView.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/views/layout/LayoutView.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { title: '首页', icon: 'House', roles: ['admin', 'dispatcher', 'tender', 'finance'] }
      },
      // 调度模块
      {
        path: 'dispatch',
        name: 'Dispatch',
        redirect: '/dispatch/vehicle',
        meta: { title: '调度管理', icon: 'Van', roles: ['admin', 'dispatcher'] },
        children: [
          {
            path: 'vehicle',
            name: 'Vehicle',
            component: () => import('@/views/dispatch/VehicleView.vue'),
            meta: { title: '车辆管理', roles: ['admin', 'dispatcher'] }
          },
          {
            path: 'driver',
            name: 'Driver',
            component: () => import('@/views/dispatch/DriverView.vue'),
            meta: { title: '驾驶员管理', roles: ['admin', 'dispatcher'] }
          }
        ]
      },
      // 招投标模块
      {
        path: 'tender',
        name: 'Tender',
        redirect: '/tender/list',
        meta: { title: '招投标管理', icon: 'Document', roles: ['admin', 'tender', 'finance'] },
        children: [
          {
            path: 'list',
            name: 'TenderList',
            component: () => import('@/views/tender/TenderListView.vue'),
            meta: { title: '招标项目', roles: ['admin', 'tender', 'finance'] }
          }
        ]
      },
      // 财务模块
      {
        path: 'finance',
        name: 'Finance',
        redirect: '/finance/transport',
        meta: { title: '财务汇总', icon: 'DataAnalysis', roles: ['admin', 'finance'] },
        children: [
          {
            path: 'transport',
            name: 'FinanceTransport',
            component: () => import('@/views/finance/TransportSummaryView.vue'),
            meta: { title: '运输业务汇总', roles: ['admin', 'finance'] }
          },
          {
            path: 'tender',
            name: 'FinanceTender',
            component: () => import('@/views/finance/TenderSummaryView.vue'),
            meta: { title: '招投标业务汇总', roles: ['admin', 'finance'] }
          }
        ]
      },
      // 系统管理
      {
        path: 'system',
        name: 'System',
        redirect: '/system/users',
        meta: { title: '系统管理', icon: 'Setting', roles: ['admin'] },
        children: [
          {
            path: 'users',
            name: 'Users',
            component: () => import('@/views/system/UsersView.vue'),
            meta: { title: '用户管理', roles: ['admin'] }
          }
        ]
      }
    ]
  },
  {
    path: '/403',
    name: '403',
    component: () => import('@/views/error/403View.vue'),
    meta: { title: '无权限', requiresAuth: false }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 导航守卫
router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()

  if (to.meta.requiresAuth === false) {
    if (to.path === '/login' && userStore.isLoggedIn) {
      next('/dashboard')
    } else {
      next()
    }
    return
  }

  if (!userStore.isLoggedIn) {
    next('/login')
    return
  }

  // 角色权限检查
  const allowedRoles = to.meta.roles as string[] | undefined
  if (allowedRoles && userStore.role && !allowedRoles.includes(userStore.role)) {
    next('/403')
    return
  }

  next()
})

export default router
