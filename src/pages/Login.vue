<template>
  <div class="login-wrap">
    <div class="logo-box">
      <div class="logo">🎓</div>
      <h1>园集 CampusLink</h1>
      <p>同校相遇 · 物尽其用 · 创意共生</p>
    </div>

    <el-input v-model="form.account" placeholder="学号 / 校园账号" class="field" />
    <el-input v-model="form.password" type="password" placeholder="校园统一认证密码" class="field" show-password />

    <div class="auth-tip">
      <span>🛡️</span>
      <span>平台仅限本校在校师生注册使用，登录后将进行实名身份核验；未通过认证仅可浏览公开内容，无法发帖、交易、参与众筹与活动报名。</span>
    </div>

    <button class="btn block" @click="goHome">校园统一认证登录</button>

    <label class="agree">
      <el-checkbox v-model="agreed" />
      <span>我已阅读并同意 <b>《用户服务协议》</b> 与 <b>《隐私政策》</b>，承诺在平台内遵守校园文明规范。</span>
    </label>

    <div class="other">遇到登录问题？<a href="javascript:;">联系管理员</a></div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const form = ref({ account: '', password: '' })
const agreed = ref(true)

const goHome = () => {
  if (!agreed.value) return ElMessage.warning('请先勾选并同意用户协议')
  if (!form.value.account) return ElMessage.warning('请输入学号')
  router.push('/home')
}
</script>

<style scoped>
.login-wrap { padding: 40px 24px 0; }
.logo-box { text-align: center; margin-bottom: 36px; }
.logo {
  width: 76px; height: 76px; margin: 0 auto 16px; border-radius: 24px;
  background: linear-gradient(135deg, #4F7CFF, #7FA8FF);
  display: flex; align-items: center; justify-content: center; font-size: 36px;
  box-shadow: 0 12px 28px rgba(79,124,255,.35);
}
.logo-box h1 { font-size: 24px; letter-spacing: 2px; }
.logo-box p { font-size: 13px; color: var(--text-2); margin-top: 8px; }
.field { margin-bottom: 16px; }
.field :deep(.el-input__wrapper) { height: 48px; border-radius: 14px; }
.auth-tip {
  display: flex; gap: 10px; background: #EEF3FF; border-radius: 14px;
  padding: 14px; font-size: 12px; color: var(--primary-dark); line-height: 1.7; margin: 18px 0;
}
.agree { display: flex; align-items: flex-start; gap: 8px; font-size: 12px; color: var(--text-3); margin: 16px 0; }
.agree b { color: var(--primary); }
.other { text-align: center; margin-top: 24px; font-size: 13px; color: var(--text-3); }
.other a { color: var(--primary); }
</style>
