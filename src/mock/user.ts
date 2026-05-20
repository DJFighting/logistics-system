import Mock from 'mockjs'

const users = [
  { id: 1, username: 'admin', password: '123456', realName: '系统管理员', role: 'admin' },
  { id: 2, username: 'dispatcher', password: '123456', realName: '张调度', role: 'dispatcher' },
  { id: 3, username: 'tender', password: '123456', realName: '李招标', role: 'tender' },
  { id: 4, username: 'finance', password: '123456', realName: '王财务', role: 'finance' }
]

// 登录接口
Mock.mock('/api/login', 'post', (options: { body: string }) => {
  const { username, password } = JSON.parse(options.body)
  const user = users.find(u => u.username === username && u.password === password)
  if (user) {
    return {
      code: 200,
      message: '登录成功',
      data: {
        id: user.id,
        username: user.username,
        realName: user.realName,
        role: user.role,
        token: Mock.mock('@guid')
      }
    }
  }
  return { code: 401, message: '用户名或密码错误', data: null }
})

// 获取用户列表
Mock.mock('/api/users', 'get', () => {
  return {
    code: 200,
    data: users.map(u => ({ id: u.id, username: u.username, realName: u.realName, role: u.role }))
  }
})

export { users }
