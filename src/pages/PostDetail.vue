<template>
  <div v-if="post">
    <div class="navbar">
      <RouterLink class="back" to="/circle">‹</RouterLink>
      <span class="title">帖子详情</span>
      <span class="nav-action">私信</span>
    </div>

    <div class="card">
      <div class="post-head">
        <div class="avatar sm">{{ post.author[0] }}</div>
        <div class="meta"><b>{{ post.author }}</b><span>{{ post.college }} · {{ post.time }}</span></div>
        <span class="tag" v-if="post.verified">✓ 实名</span>
      </div>
      <div class="post-text">{{ post.title }}，{{ post.content }}</div>
      <div class="post-imgs" v-if="post.imgs && post.imgs.length">
        <div class="ph" v-for="(t, i) in post.imgs" :key="i" :class="t"></div>
      </div>
      <div class="votes" v-if="post.votes">
        <div class="vote" v-for="v in post.votes" :key="v.label">
          <div class="vt"><span>{{ v.label }}</span><span>{{ v.pct }}%</span></div>
          <div class="vbar"><i :style="{ width: v.pct + '%' }"></i></div>
        </div>
      </div>
      <div class="post-foot">
        <span>👍 {{ post.likes }}</span><span>💬 {{ post.comments }}</span><span>⭐ {{ post.stars }}</span><span>↗ 分享</span>
      </div>
    </div>

    <div class="card">
      <div class="cm-title">评论 ({{ comments.length }})</div>
      <div class="cm-item" v-for="c in comments" :key="c.name">
        <div class="avatar sm">{{ c.name[0] }}</div>
        <div class="cm-body">
          <div class="cm-name">{{ c.name }}</div>
          <div class="cm-text">{{ c.text }}</div>
        </div>
      </div>
    </div>

    <div class="comment-bar">
      <el-input v-model="draft" placeholder="写下你的评论..." />
      <button class="btn sm" @click="send">发送</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { posts } from '@/mock'

const route = useRoute()
const post = computed(() => posts.find(p => p.id === Number(route.params.id)))

const comments = ref([
  { name: '溪溪', text: '我也是备考 11408，可以一起！' },
  { name: '阿泽', text: '求个自习室座位号，明天过去看看。' }
])
const draft = ref('')
const send = () => {
  if (!draft.value.trim()) return ElMessage.warning('评论内容不能为空')
  comments.value.push({ name: '我', text: draft.value })
  draft.value = ''
  ElMessage.success('评论已发布')
}
</script>

<style scoped>
.card { margin-bottom: 14px; }
.post-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.post-head .meta { flex: 1; }
.post-head .meta b { font-size: 14px; display: block; }
.post-head .meta span { font-size: 11px; color: var(--text-3); }
.post-text { font-size: 14px; line-height: 1.7; margin-bottom: 10px; }
.post-imgs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; }
.post-imgs .ph { aspect-ratio: 1; }
.votes { display: flex; flex-direction: column; gap: 10px; margin: 6px 0 10px; }
.vote { background: #F4F6FB; border-radius: 12px; padding: 10px 12px; }
.vote .vt { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
.vote .vbar { height: 8px; background: #E2E8F2; border-radius: 4px; overflow: hidden; }
.vote .vbar i { display: block; height: 100%; background: var(--primary); border-radius: 4px; }
.post-foot { display: flex; gap: 22px; font-size: 12px; color: var(--text-3); border-top: 1px solid var(--line); padding-top: 12px; }
.cm-title { font-size: 15px; font-weight: 700; margin-bottom: 14px; }
.cm-item { display: flex; gap: 10px; margin-bottom: 14px; }
.cm-body { flex: 1; }
.cm-name { font-size: 13px; font-weight: 600; }
.cm-text { font-size: 13px; color: var(--text-2); margin-top: 3px; line-height: 1.6; }
.comment-bar { position: absolute; left: 0; right: 0; bottom: 0; display: flex; gap: 10px; padding: 12px 16px; background: #fff; border-top: 1px solid var(--line); }
.comment-bar .el-input { flex: 1; }
</style>
