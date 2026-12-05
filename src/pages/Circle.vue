<template>
  <div>
    <div class="navbar">
      <span class="title">校园圈子</span>
      <span class="nav-action" @click="$router.push('/publish/post')">＋ 建圈</span>
    </div>
    <div class="tabs">
      <span v-for="t in tabs" :key="t" class="t" :class="{ active: activeTab === t }" @click="activeTab = t">{{ t }}</span>
    </div>

    <div class="circle-strip">
      <div class="circle-chip" v-for="c in circles" :key="c.name">
        <div class="cico">{{ c.ico }}</div><div class="cname">{{ c.name }}</div><div class="cnum">{{ c.num }}人</div>
      </div>
    </div>

    <div v-if="loading" class="loading">加载中…</div>

    <div class="post-card" v-for="p in posts" :key="p.id" @click="$router.push('/post/' + p.id)">
      <div class="post-head">
        <img v-if="p.author.avatar" class="avatar sm" :src="p.author.avatar" :alt="p.author.name" />
        <div v-else class="avatar sm">{{ p.author.name?.[0] }}</div>
        <div class="meta"><b>{{ p.author.name }}</b><span>{{ p.createdAt }}</span></div>
        <span class="tag" v-if="p.voteOptions.length">投票</span>
        <span v-if="p.author.id === CURRENT_USER.id" class="post-del" @click.stop="handleDelete(p.id)">⋯</span>
      </div>
      <div class="post-text">{{ p.title }}，{{ p.content }}</div>
      <div class="post-imgs" :class="`n${Math.min(p.images.length, 5)}`" v-if="p.images.length">
        <el-image
          v-for="(img, i) in p.images"
          :key="i"
          class="ph"
          :src="img"
          :preview-src-list="p.images"
          :initial-index="i"
          fit="cover"
          preview-teleported
          hide-on-click-modal
          @click.stop
        />
      </div>
      <div class="votes" v-if="p.voteOptions.length" :class="{ exhausted: isExhausted(p) }" @click.stop>
        <div class="vote-tip">每人可投 {{ p.maxVotesPerUser }} 票，你还剩 {{ remainVotes(p) }} 票</div>
        <div class="vote" v-for="v in p.voteOptions" :key="v.id"
             :class="{ voted: myVoteCount(p, v) > 0 }" @click="handleVote(p.id, v.id)">
          <div class="vt">
            <span>{{ v.name }}</span>
            <span>{{ votePct(p, v) }}%<i v-if="myVoteCount(p, v)" class="mine">×{{ myVoteCount(p, v) }}</i></span>
          </div>
          <div class="vbar"><i :style="{ width: votePct(p, v) + '%' }"></i></div>
        </div>
      </div>
      <div class="post-foot">
        <span class="like" :class="{ liked: p.liked }" @click.stop="handleLike(p.id)">👍 {{ p.likeCount }}</span>
        <span @click.stop="$router.push('/post/' + p.id)">💬 {{ p.commentCount }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPosts, toggleLike, vote, removePost, CURRENT_USER } from '@/mock/postMock'

const tabs = ['推荐', '关注', '我的发帖']
const activeTab = ref('推荐')
const circles = [
  { ico: '📚', name: '考研互助圈', num: 1284 },
  { ico: '📷', name: '光影摄影圈', num: 862 },
  { ico: '🏀', name: '篮球校队圈', num: 531 },
  { ico: '🍜', name: '食堂美食圈', num: 2047 },
  { ico: '🎨', name: '手作文创圈', num: 419 }
]

const posts = ref([])
const loading = ref(false)

/** 投票选项按票数占比换算百分比 */
const votePct = (p, v) => {
  const total = p.voteOptions.reduce((sum, o) => sum + (o.count || 0), 0)
  return total ? Math.round(((v.count || 0) / total) * 100) : 0
}

/** 我在该选项上投了几票（按选项 id 查） */
const myVoteCount = (p, v) => p.myVotes?.[v.id] || 0

/** 我已经用掉的投票次数 */
const usedVotes = (p) => Object.values(p.myVotes || {}).reduce((sum, n) => sum + (Number(n) || 0), 0)

/** 我还剩几票 */
const remainVotes = (p) => Math.max(0, (p.maxVotesPerUser ?? 1) - usedVotes(p))

/** 次数用完 → 投票条置灰 */
const isExhausted = (p) => remainVotes(p) <= 0

/** silent = true 时不显示整块 loading，用于点赞后的静默刷新 */
const loadList = async ({ silent = false } = {}) => {
  if (!silent) loading.value = true
  try {
    const { list } = await getPosts({ page: 1, pageSize: 100 })
    posts.value = list
  } catch (e) {
    ElMessage.error('加载失败，请稍后再试')
  } finally {
    loading.value = false
  }
}

onMounted(loadList)

const handleLike = async (id) => {
  try {
    await toggleLike(id)
    await loadList({ silent: true })
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}

const handleVote = async (id, optionId) => {
  try {
    const res = await vote(id, optionId)
    if (!res.ok) {
      if (res.reason === 'exhausted') return ElMessage.warning('你的投票次数已用完')
      return ElMessage.warning('投票失败，请稍后再试')
    }
    await loadList({ silent: true })
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}

const handleDelete = async (id) => {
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
    await removePost(id)
    ElMessage.success('已删除')
    await loadList({ silent: true })
  } catch (e) {
    ElMessage.error('删除失败，请稍后再试')
  }
}
</script>

<style scoped>
.tabs { display: flex; gap: 22px; padding: 4px 16px 12px; }
.tabs .t { font-size: 16px; color: var(--text-3); padding-bottom: 6px; }
.tabs .t.active { color: var(--text); font-weight: 700; border-bottom: 2px solid var(--primary); }
.loading { padding: 60px 0; text-align: center; font-size: 13px; color: var(--text-3); }
.circle-strip { display: flex; gap: 10px; flex-wrap: nowrap; padding: 0 16px 14px; overflow-x: auto; }
.circle-strip::-webkit-scrollbar { width: 0; }
.circle-chip { flex-shrink: 0; background: #fff; border-radius: 14px; padding: 10px 14px; text-align: center; min-width: 86px; }
.circle-chip .cico { font-size: 22px; }
.circle-chip .cname { font-size: 12px; margin-top: 5px; }
.circle-chip .cnum { font-size: 10px; color: var(--text-3); }
.post-card { margin: 0 16px 14px; background: #fff; border-radius: var(--radius); padding: 14px; cursor: pointer; }
.post-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.post-head .meta { flex: 1; }
.post-head .avatar { object-fit: cover; }
.post-head .meta b { font-size: 14px; display: block; }
.post-head .meta span { font-size: 11px; color: var(--text-3); }
.post-del { font-size: 18px; line-height: 1; color: var(--text-3); cursor: pointer; padding: 0 4px; }
.post-text { font-size: 14px; line-height: 1.6; margin-bottom: 10px; }
.post-imgs { display: grid; gap: 6px; margin-top: 8px; }
.post-imgs.n1 { grid-template-columns: 1fr; width: 66%; }
.post-imgs.n1 .ph { aspect-ratio: 4 / 3; }
.post-imgs.n2 { grid-template-columns: repeat(2, 1fr); width: 66%; }
.post-imgs.n2 .ph { aspect-ratio: 1; }
.post-imgs.n3 { grid-template-columns: repeat(3, 1fr); }
.post-imgs.n3 .ph { aspect-ratio: 1; }
.post-imgs.n4 { grid-template-columns: repeat(2, 1fr); width: 66%; }
.post-imgs.n4 .ph { aspect-ratio: 1; }
.post-imgs.n5 { grid-template-columns: repeat(3, 1fr); }
.post-imgs.n5 .ph { aspect-ratio: 1; }

.post-imgs .ph {
  display: block;
  width: 100%;
  object-fit: cover;
  border-radius: 4px;
}
.votes { display: flex; flex-direction: column; gap: 10px; margin: 6px 0 10px; }
.vote-tip { font-size: 12px; color: var(--text-3); }
.vote { background: #F4F6FB; border-radius: 12px; padding: 10px 12px; cursor: pointer; transition: background .15s; }
.vote:hover { background: #EAF0FF; }
.vote.voted { background: #EEF3FF; }
.vote.voted .vt { color: var(--primary); font-weight: 600; }
.vote .mine { font-style: normal; margin-left: 4px; color: var(--primary); font-weight: 600; }
.votes.exhausted { opacity: .6; }
.votes.exhausted .vote { cursor: not-allowed; }
.votes.exhausted .vote:hover { background: #F4F6FB; }
.vote .vt { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
.vote .vbar { height: 8px; background: #E2E8F2; border-radius: 4px; overflow: hidden; }
.vote .vbar i { display: block; width: 0; max-width: 100%; height: 100%; background: var(--primary); border-radius: 4px; }
.post-foot { display: flex; gap: 22px; font-size: 12px; color: var(--text-3); }
.post-foot .like { cursor: pointer; }
.post-foot .liked { color: var(--primary); font-weight: 600; }
</style>
