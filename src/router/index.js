import { createRouter, createWebHistory } from 'vue-router'
import { isAdminLoggedIn } from '@/utils/adminAuth'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: () => import('@/pages/Login.vue') },

  // 学生端主 Tab 页（显示底部导航）
  { path: '/home', meta: { tab: true }, component: () => import('@/pages/Home.vue') },
  { path: '/circle', meta: { tab: true }, component: () => import('@/pages/Circle.vue') },
  { path: '/idle', meta: { tab: true }, component: () => import('@/pages/Idle.vue') },
  { path: '/crowdfund', meta: { tab: true }, component: () => import('@/pages/Crowdfund.vue') },
  { path: '/activity', meta: { tab: true }, component: () => import('@/pages/Activity.vue') },
  { path: '/profile', meta: { tab: true }, component: () => import('@/pages/Profile.vue') },
  { path: '/message', component: () => import('@/pages/Message.vue') },

  // 详情页
  { path: '/post/:id', component: () => import('@/pages/PostDetail.vue') },
  { path: '/idle/:id', component: () => import('@/pages/IdleDetail.vue') },
  { path: '/crowdfund/:id', component: () => import('@/pages/CrowdfundDetail.vue') },
  { path: '/activity/:id', component: () => import('@/pages/ActivityDetail.vue') },

  // 发布表单页
  { path: '/publish/post', component: () => import('@/pages/PublishPost.vue') },
  { path: '/publish/idle', component: () => import('@/pages/PublishIdle.vue') },
  { path: '/publish/crowdfund', component: () => import('@/pages/PublishCrowdfund.vue') },
  { path: '/publish/activity', component: () => import('@/pages/PublishActivity.vue') },

  // 后台数据大屏（全屏宽屏）
  { path: '/board', meta: { board: true }, component: () => import('@/pages/Dashboard.vue') },

  // 管理端（桌面宽屏，需要登录）
  { path: '/admin/login', meta: { admin: true }, component: () => import('@/pages/AdminLogin.vue') },
  { path: '/admin', meta: { admin: true, adminAuth: true }, component: () => import('@/pages/Admin.vue') }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 管理端登录守卫：未登录访问 /admin 跳登录页，已登录再访问登录页回管理端
router.beforeEach((to) => {
  const logged = isAdminLoggedIn()
  if (to.meta.adminAuth && !logged) {
    return { path: '/admin/login', query: { redirect: to.fullPath } }
  }
  if (to.path === '/admin/login' && logged) {
    return { path: '/admin' }
  }
  return true
})

export default router
