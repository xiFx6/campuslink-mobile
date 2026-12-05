<template>
  <div>
    <div class="navbar">
      <RouterLink class="back" to="/circle">‹</RouterLink>
      <span class="title">帖子详情</span>
      <span class="nav-action">私信</span>
    </div>

    <div v-if="loading" class="loading">加载中…</div>

    <div v-else-if="!post" class="empty">
      <div class="empty-text">帖子不存在</div>
      <RouterLink class="btn ghost sm" to="/circle">返回圈子</RouterLink>
    </div>

    <template v-else>
      <div class="card">
        <div class="post-head">
          <img v-if="post.author.avatar" class="avatar sm" :src="post.author.avatar" :alt="post.author.name" />
          <div v-else class="avatar sm">{{ post.author.name?.[0] }}</div>
          <div class="meta"><b>{{ post.author.name }}</b><span>{{ post.createdAt }}</span></div>
          <span class="tag" v-if="post.type === 'vote'">投票</span>
        </div>
        <div class="post-text">{{ post.title }}，{{ post.content }}</div>
        <div class="post-imgs" v-if="post.images.length">
          <img class="ph" v-for="(img, i) in post.images" :key="i" :src="img" alt="" />
        </div>
        <div class="votes" v-if="post.voteOptions.length">
          <div class="vote" v-for="v in post.voteOptions" :key="v.name">
            <div class="vt"><span>{{ v.name }}</span><span>{{ votePct(v) }}%</span></div>
            <div class="vbar"><i :style="{ width: votePct(v) + '%' }"></i></div>
          </div>
        </div>
        <div class="post-foot">
          <span class="like" :class="{ liked: post.liked }" @click="handleLike">👍 {{ post.likeCount }}</span>
          <span>💬 {{ post.commentCount }}</span>
          <span>↗ 分享</span>
        </div>
      </div>

      <div class="card">
        <div class="cm-title">评论 ({{ post.comments.length }})</div>
        <div class="cm-item" v-for="c in post.comments" :key="c.id">
          <img v-if="c.author?.avatar" class="avatar sm" :src="c.author.avatar" :alt="c.author?.name" />
          <div v-else class="avatar sm">{{ c.author?.name?.[0] }}</div>
          <div class="cm-body">
            <div class="cm-name">{{ c.author?.name }}</div>
            <div class="cm-text">{{ c.content }}</div>
            <div class="cm-time">{{ c.createdAt }}</div>
          </div>
        </div>
      </div>

      <div class="comment-bar">
        <el-input v-model="draft" placeholder="写下你的评论..." />
        <button class="btn sm" :disabled="sending" @click="send">发送</button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getPostById, toggleLike, addComment } from '@/mock/postMock'

const route = useRoute()
const post = ref(null)
const loading = ref(true)
const sending = ref(false)
const draft = ref('')

/** 投票选项按票数占比换算百分比 */
const votePct = (v) => {
  const total = (post.value?.voteOptions || []).reduce((sum, o) => sum + (o.count || 0), 0)
  return total ? Math.round(((v.count || 0) / total) * 100) : 0
}

/** 首次进入显示 loading；点赞/评论后的刷新不整块闪烁 */
const loadPost = async () => {
  if (!post.value) loading.value = true
  try {
    post.value = await getPostById(route.params.id)
  } catch (e) {
    ElMessage.error('加载失败，请稍后再试')
  } finally {
    loading.value = false
  }
}

onMounted(loadPost)

const handleLike = async () => {
  if (!post.value) return
  try {
    await toggleLike(post.value.id)
    await loadPost()
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}

const send = async () => {
  if (!draft.value.trim()) return ElMessage.warning('评论内容不能为空')
  if (!post.value) return

  sending.value = true
  try {
    const comment = await addComment(post.value.id, draft.value)
    if (!comment) {
      ElMessage.warning('评论失败，请稍后再试')
      return
    }
    draft.value = ''
    await loadPost()
    ElMessage.success('评论已发布')
  } catch (e) {
    ElMessage.error('评论失败，请稍后再试')
  } finally {
    sending.value = false
  }
}
</script>

<style scoped>
.card { margin-bottom: 14px; }
.loading { padding: 60px 0; text-align: center; font-size: 13px; color: var(--text-3); }
.empty { padding: 80px 0; text-align: center; font-size: 14px; color: var(--text-3); }
.empty .btn { margin-top: 16px; }
.post-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.post-head .meta { flex: 1; }
.post-head .avatar { object-fit: cover; }
.post-head .meta b { font-size: 14px; display: block; }
.post-head .meta span { font-size: 11px; color: var(--text-3); }
.post-text { font-size: 14px; line-height: 1.7; margin-bottom: 10px; }
.post-imgs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; }
.post-imgs .ph { aspect-ratio: 1; object-fit: cover; }
.votes { display: flex; flex-direction: column; gap: 10px; margin: 6px 0 10px; }
.vote { background: #F4F6FB; border-radius: 12px; padding: 10px 12px; }
.vote .vt { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
.vote .vbar { height: 8px; background: #E2E8F2; border-radius: 4px; overflow: hidden; }
.vote .vbar i { display: block; height: 100%; background: var(--primary); border-radius: 4px; }
.post-foot { display: flex; gap: 22px; font-size: 12px; color: var(--text-3); border-top: 1px solid var(--line); padding-top: 12px; }
.post-foot .like { cursor: pointer; }
.post-foot .liked { color: var(--primary); font-weight: 600; }
.cm-item .avatar { object-fit: cover; }
.cm-time { font-size: 11px; color: var(--text-3); margin-top: 4px; }
.cm-title { font-size: 15px; font-weight: 700; margin-bottom: 14px; }
.cm-item { display: flex; gap: 10px; margin-bottom: 14px; }
.cm-body { flex: 1; }
.cm-name { font-size: 13px; font-weight: 600; }
.cm-text { font-size: 13px; color: var(--text-2); margin-top: 3px; line-height: 1.6; }
.comment-bar { position: absolute; left: 0; right: 0; bottom: 0; display: flex; gap: 10px; padding: 12px 16px; background: #fff; border-top: 1px solid var(--line); }
.comment-bar .el-input { flex: 1; }
</style>
