<template>
  <div>
    <div class="navbar">
      <span class="title">社团活动</span>
      <span class="nav-action" @click="$router.push('/publish/activity')">＋ 发起活动</span>
    </div>

    <div class="filters">
      <span v-for="f in filters" :key="f" class="fchip" :class="{ active: active === f }" @click="active = f">{{ f }}</span>
    </div>

    <div v-if="loading" class="loading">加载中…</div>

    <div class="act-card" v-for="a in list" :key="a.id" @click="$router.push('/activity/' + a.id)">
      <div class="act-cover">
        <img v-if="a.cover" class="cover-img" :src="a.cover" alt="" />
        <div v-else class="cover-ph ph" :class="a.tone"></div>
        <span class="type">{{ a.type }}</span>
        <span class="status" :class="'s-' + activityState(a)">{{ STATE_TEXT[activityState(a)] }}</span>
      </div>
      <div class="act-body">
        <h3>{{ a.title }}</h3>
        <div class="act-line">🕐 {{ formatActivityTime(a) }}</div>
        <div class="act-line">📍 {{ a.place }} · 主办：{{ a.org }}</div>
        <div class="act-foot">
          <span class="quota">已报名 <b>{{ a.joined }}</b>/{{ a.quota }} 人</span>
          <span class="btn sm">查看详情</span>
        </div>
      </div>
    </div>

    <div v-if="!loading && !list.length" class="empty">该筛选下暂无活动</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getActivities, activityState, formatActivityTime, STATE_TEXT } from '@/mock/activityMock'
import { CURRENT_USER } from '@/mock/postMock'

const filters = ['全部', '招募中', '已满员', '已结束', '我的发布']
const active = ref('全部')

const activities = ref([])
const loading = ref(false)

const isMine = (a) => a.author.id === CURRENT_USER.id

const load = async () => {
  loading.value = true
  try {
    const { list: data } = await getActivities()
    activities.value = data
  } catch (e) {
    ElMessage.error('加载失败，请稍后再试')
  } finally {
    loading.value = false
  }
}

onMounted(load)

const list = computed(() => {
  const all = activities.value
  switch (active.value) {
    case '招募中':
      return all.filter((a) => activityState(a) === 'recruiting')
    case '已满员':
      return all.filter((a) => activityState(a) === 'full')
    case '已结束':
      return all.filter((a) => a.status === 'ended')
    case '我的发布':
      return all.filter(isMine)
    default:
      // 全部：公开可见的状态 + 自己发布的待审核/已驳回/已取消
      return all.filter(
        (a) =>
          ['recruiting', 'full', 'ended'].includes(activityState(a)) ||
          (isMine(a) && ['pending', 'rejected', 'cancelled'].includes(a.status))
      )
  }
})
</script>

<style scoped>
.filters { display: flex; gap: 10px; flex-wrap: nowrap; padding: 4px 16px 14px; overflow-x: auto; }
.filters::-webkit-scrollbar { width: 0; }
.fchip { flex-shrink: 0; background: #fff; border-radius: 16px; padding: 7px 14px; font-size: 13px; color: var(--text-2); }
.fchip.active { background: var(--primary); color: #fff; }
.loading { padding: 40px 0; text-align: center; font-size: 13px; color: var(--text-3); }
.empty { padding: 60px 0; text-align: center; font-size: 13px; color: var(--text-3); }
.act-card { margin: 0 16px 16px; background: #fff; border-radius: var(--radius); overflow: hidden; cursor: pointer; }
.act-cover { height: 130px; position: relative; overflow: hidden; }
.cover-img { display: block; width: 100%; height: 100%; object-fit: cover; }
.cover-ph { height: 100%; }
.type { position: absolute; left: 12px; top: 12px; background: rgba(255,255,255,.92); font-size: 11px; padding: 4px 10px; border-radius: 10px; color: var(--primary); }
.status { position: absolute; right: 12px; top: 12px; font-size: 11px; padding: 4px 10px; border-radius: 10px; background: rgba(255,255,255,.92); }
.status.s-recruiting { color: #16a34a; }
.status.s-full { color: #f59e0b; }
.status.s-ended { color: #9ca3af; }
.status.s-pending { color: #2563eb; }
.status.s-rejected { color: #ef4444; }
.status.s-cancelled { color: #9ca3af; }
.act-body { padding: 14px; }
.act-body h3 { font-size: 15px; margin-bottom: 8px; }
.act-line { font-size: 12px; color: var(--text-2); display: flex; gap: 6px; margin-bottom: 5px; }
.act-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 12px; }
.quota { font-size: 12px; color: var(--text-3); }
.quota b { color: var(--primary); }
</style>
