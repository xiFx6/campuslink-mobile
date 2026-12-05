<template>
  <div>
    <div class="navbar">
      <RouterLink class="back" to="/circle">‹</RouterLink>
      <span class="title">帖子详情</span>
      <span v-if="post && post.author.id === CURRENT_USER.id" class="nav-action nav-del" @click="handleDeletePost">⋯</span>
      <span v-else-if="post" class="nav-action">私信</span>
      <span v-else class="nav-action"></span>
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
        <div class="post-imgs" :class="`n${Math.min(post.images.length, 5)}`" v-if="post.images.length">
          <el-image
            v-for="(img, i) in post.images"
            :key="i"
            class="ph"
            :src="img"
            :preview-src-list="post.images"
            :initial-index="i"
            fit="cover"
            preview-teleported
            hide-on-click-modal
            @click.stop
          />
        </div>
        <div class="votes" v-if="post.voteOptions.length" :class="{ exhausted: isExhausted() }">
          <div class="vote-tip">每人可投 {{ post.maxVotesPerUser }} 票，你还剩 {{ remainVotes() }} 票</div>
          <div class="vote" v-for="v in post.voteOptions" :key="v.id"
               :class="{ voted: myVoteCount(v) > 0 }" @click="handleVote(v.id)">
            <div class="vt">
              <span>{{ v.name }}</span>
              <span>{{ votePct(v) }}%<i v-if="myVoteCount(v)" class="mine">×{{ myVoteCount(v) }}</i></span>
            </div>
            <div class="vbar"><i :style="{ width: votePct(v) + '%' }"></i></div>
          </div>
        </div>
        <div class="post-foot">
          <span class="like" :class="{ liked: post.liked }" @click="handleLike">👍 {{ post.likeCount }}</span>
          <span>💬 {{ post.commentCount }}</span>
          <span>↗ 分享</span>
        </div>
      </div>

      <div class="card cm-card">
        <div class="cm-title">评论 ({{ post.commentCount }})</div>

        <div class="cm-item" v-for="c in post.comments" :key="c.id">
          <img v-if="c.author.avatar" class="avatar sm" :src="c.author.avatar" :alt="c.author.name" />
          <div v-else class="avatar sm">{{ c.author.name?.[0] }}</div>
          <div class="cm-body">
            <div class="cm-top">
              <span class="cm-name">{{ c.author.name }}</span>
              <span class="cm-time">{{ c.createdAt }}</span>
            </div>
            <div class="cm-text">{{ c.content }}</div>

            <div class="cm-ops">
              <span class="cm-op" @click="startReply(c)">回复</span>
              <span v-if="c.author.id === CURRENT_USER.id" class="cm-op danger" @click="handleDeleteComment(c.id)">删除</span>
            </div>

            <div class="cm-replies" v-if="c.replies.length">
              <div class="cm-reply" v-for="r in c.replies" :key="r.id">
                <img v-if="r.author.avatar" class="avatar" :src="r.author.avatar" :alt="r.author.name" />
                <div v-else class="avatar">{{ r.author.name?.[0] }}</div>
                <div class="cm-reply-body">
                  <div class="cm-top">
                    <span class="cm-name">{{ r.author.name }}</span>
                    <span class="cm-time">{{ r.createdAt }}</span>
                  </div>
                  <div class="cm-text">
                    <span class="cm-reply-to">回复 @{{ r.replyTo }}：</span>{{ r.content }}
                  </div>
                  <div class="cm-ops" v-if="r.author.id === CURRENT_USER.id">
                    <span class="cm-op danger" @click="handleDeleteComment(r.id)">删除</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="comment-bar-wrap">
        <div class="reply-tip" v-if="replyTarget">
          <span>回复 @{{ replyTarget.replyTo }}</span>
          <span class="reply-tip-close" @click="cancelReply">✕</span>
        </div>
        <div class="comment-bar">
          <el-input
            v-model="draft"
            :placeholder="replyTarget ? `回复 @${replyTarget.replyTo}` : '写下你的评论...'"
          />
          <button class="btn sm" :disabled="sending" @click="send">发送</button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPostById, toggleLike, addComment, deleteComment, vote, removePost, CURRENT_USER } from '@/mock/postMock'

const route = useRoute()
const router = useRouter()
const post = ref(null)
const loading = ref(true)
const sending = ref(false)
const draft = ref('')
/** 回复目标：{ parentId: 顶层评论 id, replyTo: 被回复人名字 }，null 表示普通评论 */
const replyTarget = ref(null)

/** 投票选项按票数占比换算百分比 */
const votePct = (v) => {
  const total = (post.value?.voteOptions || []).reduce((sum, o) => sum + (o.count || 0), 0)
  return total ? Math.round(((v.count || 0) / total) * 100) : 0
}

/** 我在该选项上投了几票（按选项 id 查） */
const myVoteCount = (v) => post.value?.myVotes?.[v.id] || 0

/** 我已经用掉的投票次数 */
const usedVotes = () => Object.values(post.value?.myVotes || {}).reduce((sum, n) => sum + (Number(n) || 0), 0)

/** 我还剩几票 */
const remainVotes = () => Math.max(0, (post.value?.maxVotesPerUser ?? 1) - usedVotes())

/** 次数用完 → 投票条置灰 */
const isExhausted = () => remainVotes() <= 0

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

const handleVote = async (optionId) => {
  if (!post.value) return
  try {
    const res = await vote(post.value.id, optionId)
    if (!res.ok) {
      if (res.reason === 'exhausted') return ElMessage.warning('你的投票次数已用完')
      return ElMessage.warning('投票失败，请稍后再试')
    }
    await loadPost()
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}

const handleDeletePost = async () => {
  if (!post.value) return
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
    await removePost(post.value.id)
    ElMessage.success('已删除')
    router.back()
  } catch (e) {
    ElMessage.error('删除失败，请稍后再试')
  }
}

const send = async () => {
  if (!draft.value.trim()) return ElMessage.warning('评论内容不能为空')
  if (!post.value) return

  sending.value = true
  try {
    const comment = await addComment(
      post.value.id,
      draft.value,
      replyTarget.value?.parentId ?? null,
      replyTarget.value?.replyTo ?? null
    )
    if (!comment) {
      ElMessage.warning('评论失败，请稍后再试')
      return
    }
    draft.value = ''
    replyTarget.value = null
    await loadPost()
    ElMessage.success('评论已发布')
  } catch (e) {
    ElMessage.error('评论失败，请稍后再试')
  } finally {
    sending.value = false
  }
}

/** 点「回复」：记录父评论 id 与被回复人名字，输入框切到回复态 */
const startReply = (c) => {
  replyTarget.value = { parentId: c.id, replyTo: c.author.name }
}

const cancelReply = () => {
  replyTarget.value = null
}

const handleDeleteComment = async (commentId) => {
  if (!post.value) return
  try {
    await ElMessageBox.confirm('删除后无法恢复，确定删除？', {
      title: '删除评论',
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
    const res = await deleteComment(post.value.id, commentId)
    if (!res.ok) return ElMessage.warning('删除失败，请稍后再试')
    ElMessage.success('已删除')
    await loadPost()
  } catch (e) {
    ElMessage.error('删除失败，请稍后再试')
  }
}
</script>

<style scoped>
.card { margin-bottom: 14px; }
.loading { padding: 60px 0; text-align: center; font-size: 13px; color: var(--text-3); }
.empty { padding: 80px 0; text-align: center; font-size: 14px; color: var(--text-3); }
.empty .btn { margin-top: 16px; }
.navbar .nav-del { cursor: pointer; font-size: 18px; line-height: 1; }
.post-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.post-head .meta { flex: 1; }
.post-head .avatar { object-fit: cover; }
.post-head .meta b { font-size: 14px; display: block; }
.post-head .meta span { font-size: 11px; color: var(--text-3); }
.post-text { font-size: 14px; line-height: 1.7; margin-bottom: 10px; }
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
.post-foot { display: flex; gap: 22px; font-size: 12px; color: var(--text-3); border-top: 1px solid var(--line); padding-top: 12px; }
.post-foot .like { cursor: pointer; }
.post-foot .liked { color: var(--primary); font-weight: 600; }
.cm-card { padding: 16px; }
.cm-title { font-size: 15px; font-weight: 600; margin-bottom: 12px; }
.cm-item { display: flex; gap: 10px; }
.cm-item + .cm-item { border-top: 1px solid #f0f0f0; margin-top: 12px; padding-top: 12px; }
.cm-item .avatar { width: 28px; height: 28px; object-fit: cover; }
.cm-body { flex: 1; min-width: 0; }
.cm-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.cm-name { font-size: 13px; font-weight: 600; color: #222; }
.cm-time { font-size: 11px; color: #999; flex-shrink: 0; }
.cm-text { font-size: 14px; line-height: 1.6; color: #333; margin-top: 4px; }
.cm-ops { display: flex; gap: 14px; margin-top: 6px; font-size: 12px; color: #999; }
.cm-op { cursor: pointer; }
.cm-op.danger { color: #ff5a5f; }
.cm-replies {
  margin-left: 0;
  margin-top: 8px;
  background: #fafbfc;
  border-radius: 8px;
  padding: 8px 10px;
  border-left: 2px solid #dbe4ff;
  width: auto;
}
.cm-reply { display: flex; gap: 8px; }
.cm-reply + .cm-reply { margin-top: 10px; }
.cm-replies .avatar { width: 22px; height: 22px; font-size: 11px; object-fit: cover; }
.cm-reply-body { flex: 1; min-width: 0; }
.cm-reply-to { font-size: 14px; color: var(--primary); }
.comment-bar-wrap { position: absolute; left: 0; right: 0; bottom: 0; background: #fff; border-top: 1px solid var(--line); }
.reply-tip { display: flex; align-items: center; justify-content: space-between; padding: 8px 16px; font-size: 12px; color: var(--primary); background: #EEF3FF; }
.reply-tip-close { color: var(--text-3); cursor: pointer; padding: 0 4px; }
.comment-bar { display: flex; gap: 10px; padding: 12px 16px; background: #fff; }
.comment-bar .el-input { flex: 1; }
</style>
