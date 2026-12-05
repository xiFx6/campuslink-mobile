<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand">园集<span>CampusLink</span></div>
      <h1>管理端登录</h1>
      <p class="sub">仅限运营人员访问</p>

      <div class="field">
        <label>账号</label>
        <input v-model="username" placeholder="请输入管理员账号" @keyup.enter="handleLogin" />
      </div>

      <div class="field">
        <label>密码</label>
        <input v-model="password" type="password" placeholder="请输入密码" @keyup.enter="handleLogin" />
      </div>

      <button class="submit" :disabled="loading" @click="handleLogin">
        {{ loading ? '登录中…' : '登录' }}
      </button>

      <p class="hint">演示账号：admin / admin123</p>
      <RouterLink class="back" to="/home">← 返回学生端</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { adminLogin } from '@/utils/adminAuth'

const route = useRoute()
const router = useRouter()

const username = ref('')
const password = ref('')
const loading = ref(false)

const handleLogin = async () => {
  if (!username.value.trim() || !password.value) {
    return ElMessage.warning('请输入账号和密码')
  }

  loading.value = true
  try {
    if (!adminLogin(username.value.trim(), password.value)) {
      return ElMessage.error('账号或密码错误')
    }
    ElMessage.success('登录成功')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/admin'
    router.replace(redirect)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(ellipse at top, #1a2b4d 0%, #0c1526 60%, #060b14 100%);
  padding: 24px;
}

.login-card {
  width: 380px;
  background: #fff;
  border-radius: 20px;
  padding: 34px 32px 26px;
  box-shadow: 0 28px 70px rgba(0, 0, 0, .38);
}

.brand { font-size: 15px; font-weight: 700; color: var(--text); }
.brand span { color: var(--primary); margin-left: 6px; }
.login-card h1 { font-size: 24px; font-weight: 700; margin-top: 18px; }
.sub { font-size: 13px; color: var(--text-3); margin-top: 6px; }

.field { margin-top: 18px; }
.field label { display: block; font-size: 13px; color: var(--text-2); margin-bottom: 7px; }
.field input {
  width: 100%;
  height: 44px;
  border: 1px solid #e3e8f2;
  border-radius: 12px;
  padding: 0 14px;
  font-size: 14px;
  outline: none;
  background: #fafbfe;
}
.field input:focus { border-color: var(--primary); background: #fff; }

.submit {
  width: 100%;
  height: 46px;
  margin-top: 24px;
  border-radius: 12px;
  background: var(--primary);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
}
.submit:disabled { opacity: .65; cursor: not-allowed; }

.hint { font-size: 12px; color: var(--text-3); text-align: center; margin-top: 16px; }
.back { display: block; text-align: center; font-size: 13px; color: var(--text-2); margin-top: 18px; }
</style>
