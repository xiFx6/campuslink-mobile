<template>
  <div>
    <div class="navbar">
      <span class="title">校园文创众筹</span>
      <span class="nav-action" @click="$router.push('/publish/crowdfund')">＋ 发起项目</span>
    </div>
    <div class="tabs">
      <span v-for="t in tabs" :key="t" class="t" :class="{ active: active === t }" @click="active = t">{{ t }}</span>
    </div>

    <div class="cf-card" v-for="c in crowdfunds" :key="c.id" @click="$router.push('/crowdfund/' + c.id)">
      <div class="cf-cover ph" :class="c.tone">
        <span class="badge">🔥 热门</span>
      </div>
      <div class="cf-body">
        <h3>{{ c.title }}</h3>
        <div class="cf-team">{{ c.team }}</div>
        <div class="progress"><i :style="{ width: pct(c) + '%' }"></i></div>
        <div class="cf-meta">
          <span>已筹 <b>¥{{ c.raised.toLocaleString() }}</b> / 目标 ¥{{ c.target.toLocaleString() }}</span>
          <span>剩余 {{ c.days }} 天</span>
        </div>
        <div class="cf-foot">
          <div class="tiers"><span class="tier">¥{{ c.tiers[0].price }} {{ c.tiers[0].name }}</span></div>
          <span class="btn sm">支持</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { crowdfunds } from '@/mock'
const tabs = ['正在众筹', '已成功', '已结束', '我的项目']
const active = ref('正在众筹')
const pct = (c) => Math.round(c.raised / c.target * 100)
</script>

<style scoped>
.tabs { display: flex; gap: 20px; padding: 4px 16px 12px; }
.tabs .t { font-size: 15px; color: var(--text-3); padding-bottom: 6px; }
.tabs .t.active { color: var(--text); font-weight: 700; border-bottom: 2px solid var(--primary); }
.cf-card { margin: 0 16px 16px; background: #fff; border-radius: var(--radius); overflow: hidden; cursor: pointer; }
.cf-cover { height: 150px; position: relative; }
.badge { position: absolute; left: 12px; top: 12px; background: rgba(0,0,0,.45); color: #fff; font-size: 11px; padding: 4px 10px; border-radius: 10px; }
.cf-body { padding: 14px; }
.cf-body h3 { font-size: 15px; margin-bottom: 6px; }
.cf-team { font-size: 12px; color: var(--text-3); margin-bottom: 10px; }
.progress { height: 8px; background: #F1F3F7; border-radius: 4px; overflow: hidden; margin: 8px 0; }
.progress i { display: block; height: 100%; border-radius: 4px; background: linear-gradient(90deg, #FF8A3D, #FFB37A); }
.cf-meta { display: flex; justify-content: space-between; font-size: 12px; color: var(--text-2); }
.cf-meta b { color: var(--text); }
.cf-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 12px; }
.tiers { display: flex; gap: 8px; }
.tier { font-size: 11px; background: #F4F6FB; border-radius: 10px; padding: 6px 10px; color: var(--text-2); }
</style>
