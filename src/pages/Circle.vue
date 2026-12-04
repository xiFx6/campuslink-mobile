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

    <div class="post-card" v-for="p in posts" :key="p.id" @click="$router.push('/post/' + p.id)">
      <div class="post-head">
        <div class="avatar sm">{{ p.author[0] }}</div>
        <div class="meta"><b>{{ p.author }}</b><span>{{ p.college }} · {{ p.verified ? '已实名' : '未认证' }}</span></div>
        <span class="tag" v-if="p.votes">投票</span>
      </div>
      <div class="post-text">{{ p.title }}，{{ p.content }}</div>
      <div class="post-imgs" v-if="p.imgs && p.imgs.length">
        <div class="ph" v-for="(t, i) in p.imgs" :key="i" :class="t"></div>
      </div>
      <div class="votes" v-if="p.votes">
        <div class="vote" v-for="v in p.votes" :key="v.label">
          <div class="vt"><span>{{ v.label }}</span><span>{{ v.pct }}%</span></div>
          <div class="vbar"><i :style="{ width: v.pct + '%' }"></i></div>
        </div>
      </div>
      <div class="post-foot"><span>👍 {{ p.likes }}</span><span>💬 {{ p.comments }}</span><span>⭐ {{ p.stars }}</span></div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { posts } from '@/mock'
const tabs = ['推荐', '关注', '我的发帖']
const activeTab = ref('推荐')
const circles = [
  { ico: '📚', name: '考研互助圈', num: 1284 },
  { ico: '📷', name: '光影摄影圈', num: 862 },
  { ico: '🏀', name: '篮球校队圈', num: 531 },
  { ico: '🍜', name: '食堂美食圈', num: 2047 },
  { ico: '🎨', name: '手作文创圈', num: 419 }
]
</script>

<style scoped>
.tabs { display: flex; gap: 22px; padding: 4px 16px 12px; }
.tabs .t { font-size: 16px; color: var(--text-3); padding-bottom: 6px; }
.tabs .t.active { color: var(--text); font-weight: 700; border-bottom: 2px solid var(--primary); }
.circle-strip { display: flex; gap: 10px; flex-wrap: nowrap; padding: 0 16px 14px; overflow-x: auto; }
.circle-strip::-webkit-scrollbar { width: 0; }
.circle-chip { flex-shrink: 0; background: #fff; border-radius: 14px; padding: 10px 14px; text-align: center; min-width: 86px; }
.circle-chip .cico { font-size: 22px; }
.circle-chip .cname { font-size: 12px; margin-top: 5px; }
.circle-chip .cnum { font-size: 10px; color: var(--text-3); }
.post-card { margin: 0 16px 14px; background: #fff; border-radius: var(--radius); padding: 14px; cursor: pointer; }
.post-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.post-head .meta { flex: 1; }
.post-head .meta b { font-size: 14px; display: block; }
.post-head .meta span { font-size: 11px; color: var(--text-3); }
.post-text { font-size: 14px; line-height: 1.6; margin-bottom: 10px; }
.post-imgs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; }
.post-imgs .ph { aspect-ratio: 1; }
.votes { display: flex; flex-direction: column; gap: 10px; margin: 6px 0 10px; }
.vote { background: #F4F6FB; border-radius: 12px; padding: 10px 12px; }
.vote .vt { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
.vote .vbar { height: 8px; background: #E2E8F2; border-radius: 4px; overflow: hidden; }
.vote .vbar i { display: block; height: 100%; background: var(--primary); border-radius: 4px; }
.post-foot { display: flex; gap: 22px; font-size: 12px; color: var(--text-3); }
</style>
