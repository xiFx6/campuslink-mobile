<template>
  <div v-if="c">
    <div class="navbar">
      <RouterLink class="back" to="/crowdfund">‹</RouterLink>
      <span class="title">众筹详情</span>
      <span class="nav-action">⋯</span>
    </div>

    <div class="cover ph" :class="c.tone"></div>

    <div class="card">
      <h3>{{ c.title }}</h3>
      <div class="team">{{ c.team }}</div>
      <div class="progress"><i :style="{ width: pct + '%' }"></i></div>
      <div class="stat-row">
        <span>已筹 <b>¥{{ c.raised.toLocaleString() }}</b></span>
        <span>目标 ¥{{ c.target.toLocaleString() }}</span>
        <span>剩余 {{ c.days }} 天</span>
      </div>
      <div class="stat-row sub"><span>{{ c.backers }} 人支持</span><span>达成率 {{ pct }}%</span></div>
      <div class="desc">{{ c.desc }}</div>
    </div>

    <div class="card">
      <div class="tier-title">选择支持档位</div>
      <div class="tier" v-for="t in c.tiers" :key="t.id" :class="{ on: selected === t.id }" @click="selected = t.id">
        <div>
          <div class="t-name">{{ t.name }} · ¥{{ t.price }}</div>
          <div class="t-desc">{{ t.desc }}</div>
        </div>
        <span class="check" v-if="selected === t.id">✓</span>
      </div>
    </div>

    <div class="bottom-bar">
      <button class="btn block" :disabled="!selected" @click="support">立即支持 ¥{{ currentPrice }}</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { crowdfunds } from '@/mock'

const route = useRoute()
const c = computed(() => crowdfunds.find(x => x.id === Number(route.params.id)))
const selected = ref(null)
const pct = computed(() => Math.round(c.value.raised / c.value.target * 100))
const currentPrice = computed(() => c.value.tiers.find(t => t.id === selected.value)?.price ?? '')
const support = () => {
  if (!selected.value) return ElMessage.warning('请先选择支持档位')
  ElMessage.success('支持成功！项目达标后将校内领取')
}
</script>

<style scoped>
.cover { height: 220px; margin: 0 16px 14px; border-radius: var(--radius); }
.card { padding: 16px; }
h3 { font-size: 17px; margin-bottom: 6px; }
.team { font-size: 12px; color: var(--text-3); margin-bottom: 12px; }
.progress { height: 8px; background: #F1F3F7; border-radius: 4px; overflow: hidden; margin: 8px 0; }
.progress i { display: block; height: 100%; border-radius: 4px; background: linear-gradient(90deg, #FF8A3D, #FFB37A); }
.stat-row { display: flex; justify-content: space-between; font-size: 12px; color: var(--text-2); margin-top: 6px; }
.stat-row b { color: var(--text); }
.stat-row.sub { margin-top: 4px; }
.desc { font-size: 14px; color: var(--text-2); line-height: 1.7; margin-top: 14px; }
.tier-title { font-size: 15px; font-weight: 700; margin-bottom: 12px; }
.tier { border: 1px solid #E5E9F0; border-radius: 14px; padding: 14px; margin-bottom: 10px; position: relative; }
.tier.on { border-color: var(--primary); background: #F5F8FF; }
.t-name { font-size: 14px; font-weight: 600; }
.t-desc { font-size: 12px; color: var(--text-3); margin-top: 4px; }
.check { position: absolute; right: 14px; top: 14px; color: var(--primary); font-weight: 700; }
.bottom-bar { position: absolute; left: 0; right: 0; bottom: 0; padding: 12px 16px; background: #fff; border-top: 1px solid var(--line); }
</style>
