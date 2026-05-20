import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type UserRole = 'admin' | 'dispatcher' | 'tender' | 'finance'

export interface UserInfo {
  id: number
  username: string
  realName: string
  role: UserRole
  token: string
}

const ROLE_NAMES: Record<UserRole, string> = {
  admin: '管理员',
  dispatcher: '调度员',
  tender: '招投标专员',
  finance: '财务'
}

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<UserInfo | null>(
    JSON.parse(localStorage.getItem('userInfo') || 'null')
  )

  const isLoggedIn = computed(() => !!userInfo.value)
  const role = computed(() => userInfo.value?.role)
  const roleName = computed(() =>
    userInfo.value ? ROLE_NAMES[userInfo.value.role] : ''
  )

  function setUser(info: UserInfo) {
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  function logout() {
    userInfo.value = null
    localStorage.removeItem('userInfo')
  }

  // 权限判断
  function hasPermission(action: string): boolean {
    const r = role.value
    if (!r) return false
    if (r === 'admin') return true

    const permMap: Record<string, UserRole[]> = {
      'dispatch:edit': ['admin', 'dispatcher'],
      'dispatch:view': ['admin', 'dispatcher', 'finance'],
      'tender:edit': ['admin', 'tender'],
      'tender:view': ['admin', 'tender', 'finance'],
      'finance:view': ['admin', 'finance'],
      'system:manage': ['admin']
    }
    return (permMap[action] || []).includes(r)
  }

  return { userInfo, isLoggedIn, role, roleName, setUser, logout, hasPermission }
})
