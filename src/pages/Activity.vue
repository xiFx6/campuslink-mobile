<template>
  <div>
    <div class="navbar">
      <span class="title">社团活动</span>
      <span class="nav-action" @click="$router.push('/publish/activity')">＋ 发起活动</span>
    </div>

    <div class="filters">
      <span v-for="f in filters" :key="f" class="fchip" :class="{ active: active === f }" @click="active = f">{{ f }}</span>
    </div>

    <div class="act-card" v-for="a in activities" :key="a.id" @click="$router.push('/activity/' + a.id)">
      <div class="act-cover ph" :class="a.tone">
        <span class="type">{{ a.type }}</span>
      </div>
      <div class="act-body">
        <h3>{{ a.title }}</h3>
        <div class="act-line">🕐 {{ a.time }}</div>
        <div class="act-line">📍 {{ a.place }} · 主办：{{ a.org }}</div>
        <div class="act-foot">
          <span class="quota">已报名 <b>{{ a.joined }}</b>/{{ a.quota }} 人</span>
          <span class="btn sm">查看详情</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { activities } from '@/mock'
const filters = ['全部', '招募', '讲座', '赛事', '团建', '已结束']
const active = ref('全部')
</script>

<style scoped>
.filters { display: flex; gap: 10px; flex-wrap: nowrap; padding: 4px 16px 14px; overflow-x: auto; }
.filters::-webkit-scrollbar { width: 0; }
.fchip { flex-shrink: 0; background: #fff; border-radius: 16px; padding: 7px 14px; font-size: 13px; color: var(--text-2); }
.fchip.active { background: var(--primary); color: #fff; }
.act-card { margin: 0 16px 16px; background: #fff; border-radius: var(--radius); overflow: hidden; cursor: pointer; }
.act-cover { height: 130px; position: relative; }
.type { position: absolute; left: 12px; top: 12px; background: rgba(255,255,255,.92); font-size: 11px; padding: 4px 10px; border-radius: 10px; color: var(--primary); }
.act-body { padding: 14px; }
.act-body h3 { font-size: 15px; margin-bottom: 8px; }
.act-line { font-size: 12px; color: var(--text-2); display: flex; gap: 6px; margin-bottom: 5px; }
.act-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 12px; }
.quota { font-size: 12px; color: var(--text-3); }
.quota b { color: var(--primary); }
</style>
