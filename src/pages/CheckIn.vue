<template>
  <div class="page">
    <div class="card">
      <div class="brand">园集<span>CampusLink</span></div>

      <div v-if="loading" class="tip center">正在验证签到码…</div>

      <template v-else-if="!activity">
        <div class="result err">签到码无效</div>
        <p class="tip">请确认二维码是否来自活动主办方。</p>
        <RouterLink class="btn ghost sm" to="/activity">返回活动列表</RouterLink>
      </template>

      <template v-else>
        <h1 class="title">{{ activity.title }}</h1>
        <div class="meta">🕐 {{ formatActivityTime(activity) }}</div>
        <div class="meta">📍 {{ activity.place }} · 主办：{{ activity.org }}</div>

        <div class="result" :class="resultClass">{{ resultText }}</div>
        <p class="tip" v-if="hint">{{ hint }}</p>

        <RouterLink v-if="done" class="btn sm" :to="'/activity/' + activity.id">查看活动详情</RouterLink>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getActivityByCheckInCode, signInActivity, formatActivityTime } from '@/mock/activityMock'
import { CURRENT_USER } from '@/mock/postMock'

const route = useRoute()

const loading = ref(true)
const activity = ref(null)
const result = ref('') // ok / signed / notjoined / closed / error / invalid

/** 当前用户在活动名单里的那条记录 */
const meOf = (act) =>
  act?.participants.find((p) => String(p.userId) === String(CURRENT_USER.id)) || null

const RESULT_TEXT = {
  ok: '签到成功',
  signed: '你已签到',
  notjoined: '你不在报名名单中',
  closed: '活动已结束，无法签到',
  error: '签到失败，请稍后再试',
  invalid: '签到码无效'
}

const resultText = computed(() => RESULT_TEXT[result.value] || '')
const resultClass = computed(() => ({
  ok: result.value === 'ok' || result.value === 'signed',
  err: !['ok', 'signed'].includes(result.value)
}))
const done = computed(() => result.value === 'ok' || result.value === 'signed')

const hint = computed(() => {
  const a = activity.value
  if (!a) return ''
  if (result.value === 'notjoined') return '只有报名成功的同学才能签到，请先在活动详情页报名。'
  if (result.value === 'closed') return '活动已结束或已取消，签到通道已关闭。'
  if (result.value === 'signed') {
    const stamp = meOf(a)?.signInAt
    return stamp ? `签到时间：${stamp}` : ''
  }
  if (result.value === 'ok') return '签到成功，请按时参加活动。'
  return ''
})

onMounted(async () => {
  try {
    const a = await getActivityByCheckInCode(route.params.code)
    activity.value = a
    if (!a) {
      result.value = 'invalid'
      return
    }

    if (a.status !== 'recruiting') {
      result.value = 'closed'
      return
    }
    if (!a.joinedByMe) {
      result.value = 'notjoined'
      return
    }

    const me = a.participants.find((p) => p.name)
    if (me?.signInAt) {
      result.value = 'signed'
      return
    }

    const res = await signInActivity(a.id)
    if (res.ok) {
      result.value = 'ok'
    } else if (res.reason === 'signed') {
      result.value = 'signed'
    } else if (res.reason === 'notjoined') {
      result.value = 'notjoined'
    } else {
      result.value = 'error'
    }

    // 重新拉一次，展示最新签到时间
    activity.value = await getActivityByCheckInCode(route.params.code)
  } catch (e) {
    result.value = 'error'
    ElMessage.error('签到失败，请稍后再试')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #f4f6fb;
  padding: 24px 16px 40px;
  display: flex;
  justify-content: center;
}
.card {
  width: 100%;
  max-width: 360px;
  background: #fff;
  border-radius: var(--radius);
  padding: 22px 20px 26px;
  text-align: center;
  height: fit-content;
}
.brand { font-size: 13px; font-weight: 700; color: var(--text); text-align: left; }
.brand span { color: var(--primary); margin-left: 6px; }
.title { font-size: 18px; font-weight: 700; margin: 18px 0 10px; line-height: 1.4; }
.meta { font-size: 12px; color: var(--text-3); margin-bottom: 6px; }
.result { font-size: 22px; font-weight: 700; margin: 22px 0 10px; }
.result.ok { color: #16a34a; }
.result.err { color: #ef4444; }
.tip { font-size: 13px; color: var(--text-2); line-height: 1.6; margin-bottom: 16px; }
.tip.center { margin: 30px 0; text-align: center; }
.btn { margin-top: 6px; }
</style>
