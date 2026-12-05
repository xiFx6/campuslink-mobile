<template>
  <div v-if="loading" class="loading">加载中…</div>

  <div v-else-if="!a" class="empty">
    <div>活动不存在</div>
    <RouterLink class="btn ghost sm" to="/activity">返回活动列表</RouterLink>
  </div>

  <div v-else>
    <div class="navbar">
      <RouterLink class="back" to="/activity">‹</RouterLink>
      <span class="title">活动详情</span>
      <span class="nav-action">⋯</span>
    </div>

    <div class="cover">
      <img v-if="a.cover" class="cover-img" :src="a.cover" alt="" />
      <div v-else class="cover-ph ph" :class="a.tone"></div>
    </div>

    <div class="card">
      <div class="title-row">
        <h3>{{ a.title }}</h3>
        <span class="status" :class="'s-' + state">{{ STATE_TEXT[state] }}</span>
      </div>
      <div class="line">🕐 {{ formatActivityTime(a) }}</div>
      <div class="line">📍 {{ a.place }}</div>
      <div class="line">👥 主办：{{ a.org }} · 已报名 {{ a.joined }}/{{ a.quota }}</div>
      <div class="desc">{{ a.desc }}</div>
    </div>

    <div class="card reject-box" v-if="a.status === 'rejected'">
      <div class="reject-title">审核未通过</div>
      <div class="reject-reason">{{ a.rejectReason || '未填写驳回原因' }}</div>
      <button v-if="isMine" class="btn sm ghost" @click="goEdit">修改并重新提交</button>
    </div>

    <div class="card pending-box" v-if="a.status === 'pending'">
      活动已提交，等待管理员审核，通过后自动进入招募中。
    </div>

    <div class="card checkin" v-if="a.joinedByMe">
      <div class="checkin-head">
        <span class="checkin-title">我的签到</span>
        <span class="checkin-state" :class="{ on: !!me?.signInAt }">{{ me?.signInAt ? '已签到' : '未签到' }}</span>
      </div>
      <div v-if="me?.signInAt" class="checkin-time">签到时间：{{ me.signInAt }}</div>
      <template v-else>
        <div class="checkin-tip">{{ signInHint }}</div>
        <button class="btn sm" :disabled="!canSignIn" @click="handleSignIn">立即签到</button>
      </template>
    </div>

    <div class="card owner-box" v-if="isMine">
      <div class="owner-title">发布者操作</div>
      <div class="owner-actions">
        <button v-if="state === 'recruiting' || state === 'full'" class="btn sm ghost danger" @click="handleCancel">取消活动</button>
        <button v-if="a.status === 'rejected'" class="btn sm ghost" @click="goEdit">修改并重新提交</button>
        <span v-if="a.status === 'pending'" class="owner-tip">审核通过前不可修改</span>
        <span v-if="a.status === 'cancelled'" class="owner-tip">活动已取消</span>
        <span v-if="a.status === 'ended'" class="owner-tip">活动已结束</span>
      </div>
    </div>

    <div class="card roster" v-if="isMine">
      <div class="roster-head">
        <span class="roster-title">报名名单（{{ stats.total }}）</span>
        <span class="roster-stat">已签到 {{ stats.signed }} · 未签到 {{ stats.unsigned }}</span>
      </div>
      <div class="roster-item" v-for="p in a.participants" :key="p.userId">
        <span class="roster-name">{{ p.name }}</span>
        <span class="roster-joined">{{ p.joinedAt }}</span>
        <span
          class="roster-state"
          :class="{ on: !!p.signInAt, absent: !p.signInAt && a.status === 'ended' }"
        >{{ p.signInAt ? '已签到' : (a.status === 'ended' ? '缺席' : '未签到') }}</span>
      </div>
      <div v-if="!a.participants.length" class="roster-empty">还没有人报名</div>
    </div>

    <div class="card log-box" v-if="a.logs.length">
      <div class="log-title">活动记录</div>
      <div class="log-item" v-for="l in a.logs" :key="l.id">
        <span class="log-dot" :class="'a-' + l.action"></span>
        <div class="log-body">
          <div class="log-head">
            <span class="log-action">{{ LOG_TEXT[l.action] || l.action }}</span>
            <span class="log-time">{{ l.createdAt }}</span>
          </div>
          <div class="log-meta">
            {{ l.operator.name }}<template v-if="l.note"> · {{ l.note }}</template>
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-bar">
      <button class="btn block" :disabled="primaryDisabled" @click="handlePrimary">{{ primaryText }}</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getActivityById,
  activityState,
  formatActivityTime,
  joinActivity,
  quitActivity,
  signInActivity,
  cancelActivity,
  participantStats,
  STATE_TEXT,
  LOG_TEXT
} from '@/mock/activityMock'
import { CURRENT_USER } from '@/mock/postMock'

const route = useRoute()
const router = useRouter()

const a = ref(null)
const loading = ref(true)

const load = async () => {
  if (!a.value) loading.value = true
  try {
    a.value = await getActivityById(route.params.id)
  } catch (e) {
    ElMessage.error('加载失败，请稍后再试')
  } finally {
    loading.value = false
  }
}

onMounted(load)

const state = computed(() => (a.value ? activityState(a.value) : ''))
const isMine = computed(() => a.value?.author.id === CURRENT_USER.id)

// 报名：招募中且未报名；取消报名：已报名且活动未结束/未取消
const canJoin = computed(() => state.value === 'recruiting' && !a.value?.joinedByMe)
const canQuit = computed(
  () => !!a.value?.joinedByMe && (state.value === 'recruiting' || state.value === 'full')
)

/** 我在报名名单里的那条记录 */
const me = computed(
  () => a.value?.participants.find((p) => String(p.userId) === String(CURRENT_USER.id)) || null
)

const stats = computed(() => participantStats(a.value))

const canSignIn = computed(
  () => !!me.value && !me.value.signInAt && state.value === 'recruiting'
)

const signInHint = computed(() => {
  if (!a.value) return ''
  if (state.value === 'ended') return '活动已结束，未签到将记为缺席'
  if (state.value === 'cancelled') return '活动已取消，无需签到'
  if (state.value === 'pending') return '活动审核通过后才能签到'
  if (a.value.status === 'rejected') return '活动未通过审核'
  return '活动进行中，点击下方按钮完成签到'
})

const primaryText = computed(() => {
  const act = a.value
  if (!act) return ''
  switch (state.value) {
    case 'pending': return '审核中，暂不可报名'
    case 'rejected': return '审核未通过'
    case 'cancelled': return '活动已取消'
    case 'ended': return '活动已结束'
    case 'full': return act.joinedByMe ? '取消报名' : '名额已满'
    case 'recruiting':
      return act.joinedByMe ? '取消报名' : `立即报名（剩余 ${Math.max(0, act.quota - act.joined)} 席）`
    default: return '暂不可报名'
  }
})

const primaryDisabled = computed(() => !canJoin.value && !canQuit.value)

const FAIL_TEXT = {
  full: '名额已满',
  ended: '活动已结束',
  cancelled: '活动已取消',
  joined: '你已经报过名了',
  signed: '你已经签到过了',
  notfound: '活动不存在',
  notjoined: '你还没有报名',
  forbidden: '没有权限操作'
}

const handlePrimary = async () => {
  if (!a.value) return

  if (canQuit.value) {
    try {
      const res = await quitActivity(a.value.id)
      if (!res.ok) return ElMessage.warning(FAIL_TEXT[res.reason] || '取消失败，请稍后再试')
      await load()
      ElMessage.success('已取消报名')
    } catch (e) {
      ElMessage.error('操作失败，请稍后再试')
    }
    return
  }

  if (!canJoin.value) return

  try {
    const res = await joinActivity(a.value.id)
    if (!res.ok) return ElMessage.warning(FAIL_TEXT[res.reason] || '报名失败，请稍后再试')
    await load()
    ElMessage.success('报名成功，签到码已生成')
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}

/** 报名者自助签到 */
const handleSignIn = async () => {
  if (!a.value || !canSignIn.value) return
  try {
    const res = await signInActivity(a.value.id)
    if (!res.ok) return ElMessage.warning(FAIL_TEXT[res.reason] || '签到失败，请稍后再试')
    await load()
    ElMessage.success('签到成功')
  } catch (e) {
    ElMessage.error('签到失败，请稍后再试')
  }
}

const handleCancel = async () => {
  if (!a.value) return
  try {
    await ElMessageBox.confirm('取消后活动将关闭报名，确定取消？', {
      title: '取消活动',
      confirmButtonText: '取消活动',
      cancelButtonText: '再想想',
      type: 'warning',
      customClass: 'app-confirm',
      confirmButtonClass: 'confirm-danger',
      closeOnClickModal: false
    })
  } catch (e) {
    return
  }
  try {
    const updated = await cancelActivity(a.value.id)
    if (!updated) return ElMessage.warning('操作失败，请稍后再试')
    await load()
    ElMessage.success('活动已取消')
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}

const goEdit = () => {
  router.push('/publish/activity?id=' + a.value.id)
}
</script>

<style scoped>
.loading { padding: 60px 0; text-align: center; font-size: 13px; color: var(--text-3); }
.empty { padding: 80px 0; text-align: center; font-size: 14px; color: var(--text-3); }
.empty .btn { margin-top: 16px; }
.cover { height: 200px; margin: 0 16px 14px; border-radius: var(--radius); overflow: hidden; }
.cover-img { display: block; width: 100%; height: 100%; object-fit: cover; }
.cover-ph { height: 100%; }
.card { padding: 16px; }
.title-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
h3 { font-size: 17px; flex: 1; }
.status { flex-shrink: 0; font-size: 11px; padding: 3px 9px; border-radius: 8px; background: #f1f3f7; color: var(--text-3); }
.status.s-recruiting { background: #e8f8ee; color: #16a34a; }
.status.s-full { background: #fff4e5; color: #f59e0b; }
.status.s-pending { background: #eef3ff; color: #2563eb; }
.status.s-rejected { background: #fdecee; color: #ef4444; }
.status.s-ended { background: #f1f3f7; color: #9ca3af; }
.status.s-cancelled { background: #f1f3f7; color: #9ca3af; }
.line { font-size: 13px; color: var(--text-2); margin-bottom: 6px; }
.desc { font-size: 14px; color: var(--text-2); line-height: 1.7; margin-top: 12px; }
.reject-box { background: #fff8f8; }
.reject-title { font-size: 14px; font-weight: 600; color: #ef4444; margin-bottom: 6px; }
.reject-reason { font-size: 13px; color: var(--text-2); line-height: 1.6; margin-bottom: 12px; }
.pending-box { font-size: 13px; color: var(--text-2); line-height: 1.6; background: #f7f9ff; }
.owner-box { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.owner-title { font-size: 13px; color: var(--text-2); }
.owner-actions { display: flex; align-items: center; gap: 10px; }
.owner-tip { font-size: 12px; color: var(--text-3); }
.btn.danger { color: #ff5a5f; }
.checkin { display: flex; flex-direction: column; gap: 10px; }
.checkin-head { display: flex; align-items: center; justify-content: space-between; }
.checkin-title { font-size: 14px; font-weight: 600; }
.checkin-state { font-size: 12px; color: var(--text-3); }
.checkin-state.on { color: #16a34a; }
.checkin-time { font-size: 13px; color: var(--text-2); }
.checkin-tip { font-size: 12px; color: var(--text-3); line-height: 1.6; }
.checkin .btn:disabled { background: #c9d3e6; cursor: not-allowed; }
.roster-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 8px; }
.roster-title { font-size: 14px; font-weight: 600; }
.roster-stat { font-size: 12px; color: var(--text-3); }
.roster-item { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-top: 1px solid #f2f4f8; font-size: 13px; }
.roster-name { flex-shrink: 0; color: var(--text); }
.roster-joined { flex: 1; min-width: 0; font-size: 11px; color: var(--text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.roster-state { font-size: 12px; color: var(--text-3); flex-shrink: 0; }
.roster-state.on { color: #16a34a; }
.roster-state.absent { color: #ef4444; }
.roster-empty { font-size: 12px; color: var(--text-3); padding: 8px 0; }
.log-title { font-size: 14px; font-weight: 600; margin-bottom: 12px; }
.log-item { display: flex; gap: 10px; padding: 8px 0; }
.log-item + .log-item { border-top: 1px solid #f0f0f0; }
.log-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--primary); margin-top: 6px; flex-shrink: 0; }
.log-dot.a-reject { background: #ef4444; }
.log-dot.a-end, .log-dot.a-auto_end { background: #9ca3af; }
.log-dot.a-cancel { background: #f59e0b; }
.log-body { flex: 1; min-width: 0; }
.log-head { display: flex; justify-content: space-between; gap: 10px; }
.log-action { font-size: 13px; font-weight: 600; }
.log-time { font-size: 11px; color: var(--text-3); flex-shrink: 0; }
.log-meta { font-size: 12px; color: var(--text-3); margin-top: 3px; line-height: 1.5; }
.bottom-bar { position: absolute; left: 0; right: 0; bottom: 0; padding: 12px 16px; background: #fff; border-top: 1px solid var(--line); }
.bottom-bar .btn:disabled { background: #c9d3e6; cursor: not-allowed; }
</style>
