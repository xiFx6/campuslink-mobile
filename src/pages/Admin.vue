<template>
  <div class="admin">
    <aside class="side">
      <div class="brand">园集<span>管理端</span></div>

      <nav class="nav">
        <div class="nav-item" :class="{ active: tab === 'overview' }" @click="switchTab('overview')">
          <span class="ico">📊</span>概览
        </div>
        <div class="nav-item" :class="{ active: tab === 'posts' }" @click="switchTab('posts')">
          <span class="ico">📝</span>帖子管理
        </div>
        <div class="nav-item" :class="{ active: tab === 'activities' }" @click="switchTab('activities')">
          <span class="ico">📅</span>活动审核
        </div>
        <div class="nav-item" :class="{ active: tab === 'roster' }" @click="switchTab('roster')">
          <span class="ico">🧾</span>报名名单
        </div>
      </nav>

      <div class="side-foot">
        <div class="nav-item" @click="router.push('/home')"><span class="ico">↩</span>返回学生端</div>
        <div class="nav-item" @click="handleLogout"><span class="ico">⏻</span>退出登录</div>
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <div>
          <h1>{{ pageTitle }}</h1>
          <p>{{ pageDesc }}</p>
        </div>
        <button class="refresh" :disabled="loading" @click="refresh">
          {{ loading ? '刷新中…' : '刷新' }}
        </button>
      </header>

      <!-- 概览 -->
      <section v-if="tab === 'overview'">
        <div class="stat-grid">
          <div class="stat">
            <div class="stat-label">帖子总数</div>
            <div class="stat-num">{{ stats.total }}</div>
          </div>
          <div class="stat">
            <div class="stat-label">累计点赞</div>
            <div class="stat-num blue">{{ stats.likes }}</div>
          </div>
          <div class="stat">
            <div class="stat-label">累计评论</div>
            <div class="stat-num green">{{ stats.comments }}</div>
          </div>
          <div class="stat">
            <div class="stat-label">投票帖</div>
            <div class="stat-num purple">{{ stats.votes }}</div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <h2>最新帖子</h2>
            <span>按发布时间倒序，取前 5 条</span>
          </div>
          <table class="table">
            <thead>
              <tr><th>标题</th><th>作者</th><th>点赞</th><th>评论</th><th>发布时间</th></tr>
            </thead>
            <tbody>
              <tr v-for="p in latestPosts" :key="p.id">
                <td class="cell-title">
                  <span v-if="p.pinned" class="pin-tag">置顶</span>{{ p.title || '（无标题）' }}
                </td>
                <td>{{ p.author.name }}</td>
                <td>{{ p.likeCount }}</td>
                <td>{{ p.commentCount }}</td>
                <td class="cell-time">{{ p.createdAt }}</td>
              </tr>
              <tr v-if="!latestPosts.length">
                <td colspan="5" class="empty">{{ loading ? '加载中…' : '暂无数据' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- 帖子管理 -->
      <section v-else-if="tab === 'posts'">
        <div class="toolbar">
          <input v-model="keyword" class="search" placeholder="搜索标题 / 正文 / 作者" />
          <span class="result">共 {{ filtered.length }} 条</span>
        </div>

        <div class="panel">
          <table class="table">
            <thead>
              <tr>
                <th>标题</th><th>作者</th><th>类型</th><th>点赞</th><th>评论</th><th>发布时间</th><th class="op">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in paged" :key="p.id">
                <td class="cell-title">
                  <span v-if="p.pinned" class="pin-tag">置顶</span>{{ p.title || '（无标题）' }}
                </td>
                <td>{{ p.author.name }}</td>
                <td>
                  <span class="type" :class="{ vote: p.type === 'vote' }">{{ p.type === 'vote' ? '投票' : '图文' }}</span>
                </td>
                <td>{{ p.likeCount }}</td>
                <td>{{ p.commentCount }}</td>
                <td class="cell-time">{{ p.createdAt }}</td>
                <td class="op">
                  <button class="link" @click="handlePin(p)">{{ p.pinned ? '取消置顶' : '置顶' }}</button>
                  <button class="link danger" @click="handleDelete(p)">删除</button>
                </td>
              </tr>
              <tr v-if="!paged.length">
                <td colspan="7" class="empty">{{ loading ? '加载中…' : '没有匹配的帖子' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pager" v-if="totalPages > 1">
          <button :disabled="page === 1" @click="page--">上一页</button>
          <span>{{ page }} / {{ totalPages }}</span>
          <button :disabled="page === totalPages" @click="page++">下一页</button>
        </div>
      </section>

      <!-- 活动审核 -->
      <section v-else-if="tab === 'activities'">
        <div class="toolbar">
          <div class="chips">
            <span
              v-for="f in actFilters"
              :key="f.key"
              class="chip"
              :class="{ active: actFilter === f.key }"
              @click="actFilter = f.key"
            >{{ f.label }}</span>
          </div>
          <span class="result">共 {{ filteredActivities.length }} 条</span>
        </div>

        <div class="panel">
          <table class="table">
            <thead>
              <tr>
                <th>活动</th><th>主办</th><th>状态</th><th>时间</th><th>名额</th><th class="op wide">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="a in filteredActivities" :key="a.id">
                <td class="cell-title">{{ a.title }}</td>
                <td>{{ a.org }}</td>
                <td>
                  <span class="state" :class="'st-' + activityState(a)">{{ STATE_TEXT[activityState(a)] }}</span>
                </td>
                <td class="cell-time">{{ formatActivityTime(a) }}</td>
                <td>{{ a.joined }}/{{ a.quota }}</td>
                <td class="op wide">
                  <button v-if="a.status === 'pending'" class="link" @click="handleApprove(a)">通过</button>
                  <button v-if="a.status === 'pending'" class="link danger" @click="handleReject(a)">驳回</button>
                  <button v-if="a.status === 'recruiting'" class="link" @click="handleEnd(a)">结束</button>
                  <button class="link" @click="openEdit(a)">编辑</button>
                  <button class="link" @click="openLogs(a)">记录</button>
                </td>
              </tr>
              <tr v-if="!filteredActivities.length">
                <td colspan="6" class="empty">{{ loading ? '加载中…' : '暂无活动' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- 报名名单 -->
      <section v-else>
        <div class="toolbar">
          <el-select v-model="rosterId" placeholder="选择活动" style="width: 340px">
            <el-option
              v-for="a in rosterActivities"
              :key="a.id"
              :label="`${a.title}（${a.participants.length} 人）`"
              :value="a.id"
            />
          </el-select>
          <span class="result" v-if="rosterActivity">
            报名 {{ rosterStats.total }} · 已签到 {{ rosterStats.signed }} · 未签到 {{ rosterStats.unsigned }}
          </span>
        </div>

        <div class="panel" v-if="rosterActivity">
          <table class="table">
            <thead>
              <tr><th>姓名</th><th>报名时间</th><th>签到状态</th><th>签到时间</th><th class="op">操作</th></tr>
            </thead>
            <tbody>
              <tr v-for="p in rosterActivity.participants" :key="p.userId">
                <td class="cell-title">{{ p.name }}</td>
                <td class="cell-time">{{ p.joinedAt }}</td>
                <td>
                  <span class="state" :class="p.signInAt ? 'st-recruiting' : 'st-ended'">
                    {{ p.signInAt ? '已签到' : (rosterActivity.status === 'ended' ? '缺席' : '未签到') }}
                  </span>
                </td>
                <td class="cell-time">{{ p.signInAt || '—' }}</td>
                <td class="op">
                  <button v-if="!p.signInAt" class="link" @click="toggleSignIn(p, true)">补签</button>
                  <button v-else class="link danger" @click="toggleSignIn(p, false)">撤销签到</button>
                </td>
              </tr>
              <tr v-if="!rosterActivity.participants.length">
                <td colspan="5" class="empty">还没有人报名</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="panel"><div class="empty">暂无报名数据</div></div>
      </section>
    </main>

    <!-- 编辑活动 -->
    <el-dialog v-model="editVisible" title="编辑活动" width="520px" class="admin-dialog">
      <div class="dlg-form">
        <label>活动名称<el-input v-model="editForm.title" /></label>
        <label>主办社团<el-input v-model="editForm.org" /></label>
        <label>活动类型
          <el-select v-model="editForm.type">
            <el-option label="讲座" value="讲座" />
            <el-option label="赛事" value="赛事" />
            <el-option label="招新" value="招新" />
            <el-option label="团建" value="团建" />
            <el-option label="其他" value="其他" />
          </el-select>
        </label>
        <label>开始时间
          <el-date-picker v-model="editForm.startAt" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" style="width:100%" />
        </label>
        <label>结束时间
          <el-date-picker v-model="editForm.endAt" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" style="width:100%" />
        </label>
        <label>活动地点<el-input v-model="editForm.place" /></label>
        <label>报名上限<el-input-number v-model="editForm.quota" :min="1" :max="9999" style="width:100%" /></label>
        <label>活动简介<el-input v-model="editForm.desc" type="textarea" :rows="3" /></label>
      </div>
      <template #footer>
        <button class="dlg-cancel" @click="editVisible = false">取消</button>
        <button class="dlg-primary" :disabled="saving" @click="saveEdit">{{ saving ? '保存中…' : '保存' }}</button>
      </template>
    </el-dialog>

    <!-- 活动记录 -->
    <el-dialog v-model="logsVisible" :title="`活动记录 · ${logsTitle}`" width="560px" class="admin-dialog">
      <div class="log-list">
        <div class="log-row" v-for="l in logsList" :key="l.id">
          <div class="log-main">
            <span class="log-act" :class="'la-' + l.action">{{ LOG_TEXT[l.action] || l.action }}</span>
            <span class="log-op">{{ l.operator.name }}</span>
            <span class="log-time">{{ l.createdAt }}</span>
          </div>
          <div class="log-note" v-if="l.note">{{ l.note }}</div>
        </div>
        <div v-if="!logsList.length" class="empty">暂无记录</div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPosts, removePost, togglePin } from '@/mock/postMock'
import {
  getActivities,
  approveActivity,
  rejectActivity,
  endActivity,
  updateActivity,
  setSignIn,
  participantStats,
  activityState,
  formatActivityTime,
  STATE_TEXT,
  LOG_TEXT
} from '@/mock/activityMock'
import { adminLogout } from '@/utils/adminAuth'

const router = useRouter()

const tab = ref('overview')
const loading = ref(false)
const posts = ref([])
const activities = ref([])
const keyword = ref('')
const page = ref(1)
const pageSize = 8

const actFilter = ref('pending')
const actFilters = [
  { key: 'pending', label: '待审核' },
  { key: 'recruiting', label: '招募中' },
  { key: 'ended', label: '已结束' },
  { key: 'all', label: '全部' }
]

const filteredActivities = computed(() => {
  const list = activities.value
  switch (actFilter.value) {
    case 'pending':
      return list.filter((a) => a.status === 'pending')
    case 'recruiting':
      return list.filter((a) => ['recruiting', 'full'].includes(activityState(a)))
    case 'ended':
      return list.filter((a) => a.status === 'ended')
    default:
      return list
  }
})

const editVisible = ref(false)
const saving = ref(false)
const editId = ref(null)
const editForm = ref({ title: '', org: '', type: '', startAt: '', endAt: '', place: '', quota: 1, desc: '' })

const logsVisible = ref(false)
const logsTitle = ref('')
const logsList = ref([])

const rosterId = ref(null)
const rosterActivities = computed(() => activities.value.filter((a) => a.participants.length))
const rosterActivity = computed(
  () => activities.value.find((a) => String(a.id) === String(rosterId.value)) || null
)
const rosterStats = computed(() => participantStats(rosterActivity.value))

const pageTitle = computed(() => ({
  overview: '数据概览',
  posts: '帖子管理',
  activities: '活动审核',
  roster: '报名名单'
}[tab.value] || '管理端'))

const pageDesc = computed(() => ({
  overview: '圈子帖子实时统计',
  posts: '搜索、置顶、删除圈子帖子',
  activities: '审核用户发起的社团活动，通过后开放报名',
  roster: '查看谁报名、谁已签到，可补签或撤销'
}[tab.value] || ''))

const stats = computed(() => ({
  total: posts.value.length,
  likes: posts.value.reduce((sum, p) => sum + (p.likeCount || 0), 0),
  comments: posts.value.reduce((sum, p) => sum + (p.commentCount || 0), 0),
  votes: posts.value.filter((p) => p.type === 'vote').length
}))

/** 置顶优先，其余按发布时间倒序 */
const sortPosts = (list) =>
  [...list].sort((a, b) => {
    if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1
    return String(b.createdAt).localeCompare(String(a.createdAt))
  })

const latestPosts = computed(() => sortPosts(posts.value).slice(0, 5))

const filtered = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return sortPosts(posts.value)
  return sortPosts(
    posts.value.filter((p) =>
      (p.title || '').toLowerCase().includes(k) ||
      (p.content || '').toLowerCase().includes(k) ||
      (p.author?.name || '').toLowerCase().includes(k)
    )
  )
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))

watch(keyword, () => { page.value = 1 })
watch(totalPages, (n) => { if (page.value > n) page.value = n })

const switchTab = async (t) => {
  tab.value = t
  page.value = 1
  if (t === 'activities') await loadActivities()
}

const loadPosts = async () => {
  try {
    const { list } = await getPosts({ page: 1, pageSize: 1000 })
    posts.value = list
  } catch (e) {
    ElMessage.error('加载失败，请稍后再试')
  }
}

const loadActivities = async () => {
  try {
    const { list } = await getActivities()
    activities.value = list
    // 报名名单默认选第一个有报名的活动
    if (!list.some((a) => String(a.id) === String(rosterId.value))) {
      rosterId.value = list.find((a) => a.participants.length)?.id ?? null
    }
  } catch (e) {
    ElMessage.error('加载失败，请稍后再试')
  }
}

const refresh = async () => {
  loading.value = true
  try {
    await Promise.all([loadPosts(), loadActivities()])
  } finally {
    loading.value = false
  }
}

onMounted(refresh)

const handleApprove = async (a) => {
  try {
    const updated = await approveActivity(a.id)
    if (!updated) return ElMessage.warning('操作失败，活动可能已不在待审核状态')
    ElMessage.success('已通过，活动进入招募中')
    await loadActivities()
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}

const handleReject = async (a) => {
  let reason = ''
  try {
    const { value } = await ElMessageBox.prompt('请填写驳回原因，发布者会看到该说明', '驳回活动', {
      confirmButtonText: '确认驳回',
      cancelButtonText: '取消',
      inputPlaceholder: '例如：活动信息不完整、时间与场地冲突',
      inputValidator: (v) => (v && v.trim() ? true : '请填写驳回原因'),
      customClass: 'app-confirm',
      confirmButtonClass: 'confirm-danger',
      closeOnClickModal: false
    })
    reason = value
  } catch (e) {
    return // 取消
  }

  try {
    const updated = await rejectActivity(a.id, reason)
    if (!updated) return ElMessage.warning('操作失败，活动可能已不在待审核状态')
    ElMessage.success('已驳回')
    await loadActivities()
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}

/** 管理员手动结束活动 */
const handleEnd = async (a) => {
  try {
    await ElMessageBox.confirm('结束后活动将停止报名，确定结束？', {
      title: '结束活动',
      confirmButtonText: '结束活动',
      cancelButtonText: '取消',
      type: 'warning',
      customClass: 'app-confirm',
      confirmButtonClass: 'confirm-danger',
      closeOnClickModal: false
    })
  } catch (e) {
    return
  }
  try {
    const updated = await endActivity(a.id)
    if (!updated) return ElMessage.warning('操作失败，当前状态不可结束')
    ElMessage.success('活动已结束')
    await loadActivities()
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}

const openEdit = (a) => {
  editId.value = a.id
  editForm.value = {
    title: a.title,
    org: a.org,
    type: a.type,
    startAt: a.startAt,
    endAt: a.endAt,
    place: a.place,
    quota: a.quota,
    desc: a.desc
  }
  editVisible.value = true
}

const saveEdit = async () => {
  if (!editForm.value.title.trim()) return ElMessage.warning('请填写活动名称')
  if (!editForm.value.startAt || !editForm.value.endAt) return ElMessage.warning('请选择活动时间')
  if (new Date(editForm.value.endAt).getTime() <= new Date(editForm.value.startAt).getTime()) {
    return ElMessage.warning('结束时间必须晚于开始时间')
  }
  if (!editForm.value.quota || Number(editForm.value.quota) < 1) {
    return ElMessage.warning('报名上限至少为 1 人')
  }

  saving.value = true
  try {
    const updated = await updateActivity(editId.value, {
      ...editForm.value,
      quota: Number(editForm.value.quota)
    })
    if (!updated) return ElMessage.warning('保存失败，活动不存在')
    editVisible.value = false
    ElMessage.success('已保存')
    await loadActivities()
  } catch (e) {
    ElMessage.error('保存失败，请稍后再试')
  } finally {
    saving.value = false
  }
}

const openLogs = (a) => {
  logsTitle.value = a.title
  logsList.value = [...a.logs].sort((x, y) => String(y.createdAt).localeCompare(String(x.createdAt)))
  logsVisible.value = true
}

const toggleSignIn = async (p, checked) => {
  if (!rosterActivity.value) return
  try {
    const updated = await setSignIn(rosterActivity.value.id, p.userId, checked)
    if (!updated) return ElMessage.warning('操作失败，名单里没有这个人')
    ElMessage.success(checked ? '已补签' : '已撤销签到')
    await loadActivities()
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}

const handlePin = async (p) => {
  try {
    await togglePin(p.id)
    ElMessage.success(p.pinned ? '已取消置顶' : '已置顶')
    await loadPosts()
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}

const handleDelete = async (p) => {
  try {
    await ElMessageBox.confirm('删除后无法恢复，确定删除？', {
      title: '删除帖子',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
      customClass: 'app-confirm',
      confirmButtonClass: 'confirm-danger',
      closeOnClickModal: false
    })
  } catch (e) {
    return // 取消删除
  }
  try {
    await removePost(p.id)
    ElMessage.success('已删除')
    await loadPosts()
  } catch (e) {
    ElMessage.error('删除失败，请稍后再试')
  }
}

const handleLogout = () => {
  adminLogout()
  ElMessage.success('已退出登录')
  router.replace('/admin/login')
}
</script>

<style scoped>
.admin {
  min-height: 100vh;
  display: flex;
  background: #f4f6fb;
  color: var(--text);
}

/* ---------- 侧边栏 ---------- */
.side {
  width: 216px;
  flex-shrink: 0;
  background: linear-gradient(180deg, #101c33 0%, #0a1324 100%);
  color: #c7d4ea;
  display: flex;
  flex-direction: column;
  padding: 22px 14px 18px;
  position: sticky;
  top: 0;
  height: 100vh;
}
.brand { font-size: 18px; font-weight: 700; color: #fff; padding: 0 8px; }
.brand span { font-size: 12px; color: #8fb4ee; margin-left: 8px; font-weight: 500; }
.nav { margin-top: 26px; display: flex; flex-direction: column; gap: 4px; }
.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 42px;
  padding: 0 12px;
  border-radius: 10px;
  font-size: 14px;
  cursor: pointer;
  color: #a9b8d4;
}
.nav-item .ico { width: 18px; text-align: center; font-size: 15px; }
.nav-item:hover { background: rgba(255, 255, 255, .06); color: #fff; }
.nav-item.active { background: var(--primary); color: #fff; font-weight: 600; }
.side-foot { margin-top: auto; display: flex; flex-direction: column; gap: 4px; }

/* ---------- 主区 ---------- */
.main { flex: 1; min-width: 0; padding: 26px 30px 40px; }
.topbar { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; }
.topbar h1 { font-size: 22px; font-weight: 700; }
.topbar p { font-size: 13px; color: var(--text-3); margin-top: 5px; }
.refresh {
  height: 36px;
  padding: 0 18px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid #e3e8f2;
  color: var(--text-2);
  font-size: 13px;
}
.refresh:hover { border-color: var(--primary); color: var(--primary); }
.refresh:disabled { opacity: .6; cursor: not-allowed; }

/* ---------- 概览 ---------- */
.stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 18px; }
.stat { background: #fff; border-radius: 16px; padding: 18px 20px; }
.stat-label { font-size: 13px; color: var(--text-3); }
.stat-num { font-size: 28px; font-weight: 700; margin-top: 8px; }
.stat-num.blue { color: var(--primary); }
.stat-num.green { color: #22c55e; }
.stat-num.purple { color: #8b5cf6; }

/* ---------- 面板 / 表格 ---------- */
.panel { background: #fff; border-radius: 16px; padding: 18px 20px 8px; }
.panel-head { display: flex; align-items: baseline; gap: 12px; margin-bottom: 6px; }
.panel-head h2 { font-size: 16px; font-weight: 700; }
.panel-head span { font-size: 12px; color: var(--text-3); }

.toolbar { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
.search {
  width: 320px;
  height: 40px;
  border: 1px solid #e3e8f2;
  border-radius: 10px;
  padding: 0 14px;
  font-size: 14px;
  outline: none;
  background: #fff;
}
.search:focus { border-color: var(--primary); }
.result { font-size: 13px; color: var(--text-3); }

.table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.table th {
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-3);
  padding: 12px 10px;
  border-bottom: 1px solid #eef1f6;
}
.table td {
  padding: 13px 10px;
  font-size: 13px;
  color: var(--text-2);
  border-bottom: 1px solid #f4f6fa;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.table tbody tr:hover td { background: #fafbff; }
.table th:first-child, .table td:first-child { padding-left: 4px; }
.cell-title { color: var(--text); font-weight: 500; }
.cell-time { color: var(--text-3); font-size: 12px; }
.op { width: 132px; text-align: right; }
.table th.op { text-align: right; }
.link {
  background: none;
  border: none;
  font-size: 13px;
  color: var(--primary);
  padding: 0 2px;
  cursor: pointer;
}
.link + .link { margin-left: 12px; }
.link.danger { color: #ff5a5f; }
.pin-tag {
  display: inline-block;
  font-size: 11px;
  color: var(--primary);
  background: #eef3ff;
  border-radius: 6px;
  padding: 1px 6px;
  margin-right: 6px;
}
.type { font-size: 12px; color: var(--text-3); }
.type.vote { color: #8b5cf6; }
.empty { text-align: center; color: var(--text-3); padding: 40px 0; }

.pager { display: flex; align-items: center; justify-content: flex-end; gap: 12px; margin-top: 14px; }
.pager button {
  height: 32px;
  padding: 0 14px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid #e3e8f2;
  font-size: 13px;
  color: var(--text-2);
}
.pager button:disabled { opacity: .5; cursor: not-allowed; }
.pager span { font-size: 13px; color: var(--text-3); }

/* ---------- 活动审核 ---------- */
.chips { display: flex; gap: 8px; }
.chip {
  font-size: 13px;
  padding: 7px 14px;
  border-radius: 8px;
  background: #fff;
  color: var(--text-2);
  border: 1px solid #e3e8f2;
  cursor: pointer;
}
.chip.active { background: var(--primary); border-color: var(--primary); color: #fff; }
.state { font-size: 12px; padding: 2px 8px; border-radius: 6px; background: #f1f3f7; color: var(--text-2); }
.state.st-recruiting { background: #e8f8ee; color: #16a34a; }
.state.st-full { background: #fff4e5; color: #f59e0b; }
.state.st-pending { background: #eef3ff; color: #2563eb; }
.state.st-rejected { background: #fdecee; color: #ef4444; }
.state.st-ended, .state.st-cancelled { background: #f1f3f7; color: #9ca3af; }
.op.wide { width: 230px; }

/* ---------- 弹窗（slot 内容带 scoped 属性，正常生效） ---------- */
.dlg-form { display: flex; flex-direction: column; gap: 12px; }
.dlg-form label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--text-2); }
.dlg-form :deep(.el-select) { width: 100%; }
.dlg-cancel, .dlg-primary { height: 36px; padding: 0 18px; border-radius: 8px; font-size: 13px; cursor: pointer; }
.dlg-cancel { background: #fff; border: 1px solid #e3e8f2; color: var(--text-2); }
.dlg-primary { background: var(--primary); color: #fff; margin-left: 10px; }
.dlg-primary:disabled { opacity: .6; cursor: not-allowed; }

.log-list { display: flex; flex-direction: column; }
.log-row { padding: 12px 0; border-bottom: 1px solid #f2f4f8; }
.log-row:last-child { border-bottom: none; }
.log-main { display: flex; align-items: baseline; gap: 10px; }
.log-act { font-size: 13px; font-weight: 600; }
.log-act.la-reject { color: #ef4444; }
.log-act.la-approve { color: #16a34a; }
.log-act.la-end, .log-act.la-auto_end { color: #9ca3af; }
.log-act.la-cancel { color: #f59e0b; }
.log-op { font-size: 12px; color: var(--text-2); }
.log-time { margin-left: auto; font-size: 11px; color: var(--text-3); }
.log-note { font-size: 12px; color: var(--text-3); margin-top: 4px; line-height: 1.5; }
</style>
