/**
 * 管理端登录态（纯前端 mock）
 * 没有后端，这里用 sessionStorage 存一个标记 + 固定演示账号。
 * 接真实后端时：把 adminLogin 换成请求登录接口，isAdminLoggedIn 换成校验 token。
 */

const TOKEN_KEY = 'campuslink_admin_token'

/** 演示账号（上线前必须替换） */
export const ADMIN_ACCOUNT = {
  username: 'admin',
  password: 'admin123'
}

export function isAdminLoggedIn() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) === '1'
  } catch {
    return false
  }
}

export function adminLogin(username, password) {
  const ok = username === ADMIN_ACCOUNT.username && password === ADMIN_ACCOUNT.password
  if (ok) sessionStorage.setItem(TOKEN_KEY, '1')
  return ok
}

export function adminLogout() {
  sessionStorage.removeItem(TOKEN_KEY)
}
