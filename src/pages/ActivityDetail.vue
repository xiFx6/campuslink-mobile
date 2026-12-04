<template>
  <div v-if="a">
    <div class="navbar">
      <RouterLink class="back" to="/activity">‹</RouterLink>
      <span class="title">活动详情</span>
      <span class="nav-action">⋯</span>
    </div>

    <div class="cover ph" :class="a.tone"></div>

    <div class="card">
      <h3>{{ a.title }}</h3>
      <div class="line">🕐 {{ a.time }}</div>
      <div class="line">📍 {{ a.place }}</div>
      <div class="line">👥 主办：{{ a.org }} · 已报名 {{ a.joined }}/{{ a.quota }}</div>
      <div class="desc">{{ a.desc }}</div>
    </div>

    <div class="card qr-box" v-if="joined">
      <div class="qr-title">我的签到码（线下工作人员扫码核销）</div>
      <div class="qrcode">▦ ▦ ▦<br/>20261128</div>
      <div class="qr-tip">请在活动开始前到场出示此码</div>
    </div>

    <div class="bottom-bar">
      <button v-if="!joined" class="btn block" @click="join">立即报名（剩余 {{ a.quota - a.joined }} 席）</button>
      <button v-else class="btn block" disabled>已报名 · 待签到</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { activities } from '@/mock'

const route = useRoute()
const a = computed(() => activities.find(x => x.id === Number(route.params.id)))
const joined = ref(false)
const join = () => {
  joined.value = true
  ElMessage.success('报名成功，签到码已生成')
}
</script>

<style scoped>
.cover { height: 200px; margin: 0 16px 14px; border-radius: var(--radius); }
.card { padding: 16px; }
h3 { font-size: 17px; margin-bottom: 10px; }
.line { font-size: 13px; color: var(--text-2); margin-bottom: 6px; }
.desc { font-size: 14px; color: var(--text-2); line-height: 1.7; margin-top: 12px; }
.qr-box { text-align: center; }
.qr-title { font-size: 14px; color: var(--text-2); margin-bottom: 12px; }
.qrcode { letter-spacing: 6px; font-size: 26px; padding: 14px 0; }
.qr-tip { font-size: 12px; color: var(--text-3); }
.bottom-bar { position: absolute; left: 0; right: 0; bottom: 0; padding: 12px 16px; background: #fff; border-top: 1px solid var(--line); }
</style>
