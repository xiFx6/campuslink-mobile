<template>
  <div v-if="g">
    <div class="navbar">
      <RouterLink class="back" to="/idle">‹</RouterLink>
      <span class="title">闲置详情</span>
      <span class="nav-action">⋯</span>
    </div>

    <div class="cover ph" :class="g.tone"></div>

    <div class="card">
      <div class="price-row">
        <span class="price">¥ {{ g.price }}</span>
        <span class="tag orange">{{ g.quality }}</span>
      </div>
      <h3>{{ g.title }}</h3>
      <div class="meta">📍 {{ g.loc }} · {{ g.time }}发布</div>
      <div class="desc">{{ g.desc }}</div>
    </div>

    <div class="card seller">
      <div class="avatar sm">赵</div>
      <div class="s-info">
        <div class="s-name">卖家：赵同学</div>
        <div class="score">诚信评分：⭐⭐⭐⭐（32 笔交易）</div>
      </div>
    </div>

    <div class="bottom-bar">
      <button class="btn ghost" @click="contact">私聊卖家</button>
      <button class="btn" @click="want">标记想要</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { idles } from '@/mock'

const route = useRoute()
const g = computed(() => idles.find(i => i.id === Number(route.params.id)))
const contact = () => ElMessage.info('已打开与卖家的站内私信')
const want = () => ElMessage.success('已标记想要，卖家将收到通知')
</script>

<style scoped>
.cover { height: 220px; margin: 0 16px 14px; border-radius: var(--radius); }
.card { padding: 16px; }
.price-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.price { color: var(--red); font-weight: 700; font-size: 24px; }
h3 { font-size: 16px; margin-bottom: 8px; }
.meta { font-size: 12px; color: var(--text-3); margin-bottom: 12px; }
.desc { font-size: 14px; color: var(--text-2); line-height: 1.7; }
.seller { display: flex; gap: 12px; align-items: center; }
.s-info .s-name { font-size: 14px; font-weight: 600; }
.s-info .score { font-size: 12px; color: var(--text-3); margin-top: 3px; }
.bottom-bar { position: absolute; left: 0; right: 0; bottom: 0; display: flex; gap: 12px; padding: 12px 16px; background: #fff; border-top: 1px solid var(--line); }
.bottom-bar .btn { flex: 1; }
</style>
