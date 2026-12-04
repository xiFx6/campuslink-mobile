<template>
  <div>
    <div class="navbar">
      <span class="title">闲置集市</span>
      <span class="nav-action" @click="$router.push('/publish/idle')">＋ 发布闲置</span>
    </div>
    <div class="search">🔍 搜索书名、数码、电器、服饰…</div>

    <div class="filters">
      <span v-for="f in filters" :key="f" class="fchip" :class="{ active: active === f }" @click="active = f">{{ f }}</span>
    </div>

    <div class="goods-grid">
      <div class="goods" v-for="g in idles" :key="g.id" @click="$router.push('/idle/' + g.id)">
        <div class="ph" :class="g.tone"></div>
        <div class="info">
          <div class="gt">{{ g.title }}</div>
          <div class="gp">¥ {{ g.price }} <small>原价 ¥{{ g.origin }}</small></div>
          <div class="gloc"><span>📍 {{ g.loc }}</span><span>{{ g.time }}</span></div>
        </div>
      </div>
    </div>

    <div class="buy-card">
      <div class="bt">🛒 求购区</div>
      <div class="bd">求购：大二上学期《计算机组成原理》教材，价格可议，西宿舍区面交。—— 李同学</div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { idles } from '@/mock'
const filters = ['全部', '可自提', '可面交', '求购', '已出']
const active = ref('全部')
</script>

<style scoped>
.search { margin: 0 16px 14px; }
.filters { display: flex; gap: 10px; flex-wrap: nowrap; padding: 0 16px 14px; overflow-x: auto; }
.filters::-webkit-scrollbar { width: 0; }
.fchip { flex-shrink: 0; background: #fff; border-radius: 16px; padding: 7px 14px; font-size: 13px; color: var(--text-2); }
.fchip.active { background: var(--primary); color: #fff; }
.goods-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 0 16px; }
.goods { background: #fff; border-radius: 16px; overflow: hidden; cursor: pointer; }
.goods .ph { aspect-ratio: 1; }
.goods .info { padding: 10px 12px 12px; }
.gt { font-size: 13px; line-height: 1.5; margin-bottom: 8px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.gp { color: var(--red); font-weight: 700; font-size: 16px; }
.gp small { font-size: 11px; color: var(--text-3); font-weight: 400; }
.gloc { font-size: 11px; color: var(--text-3); margin-top: 5px; display: flex; justify-content: space-between; }
.buy-card { margin: 14px 16px; background: #FFF7F0; border: 1px dashed #FFC29A; border-radius: 16px; padding: 14px; }
.buy-card .bt { font-size: 13px; font-weight: 600; margin-bottom: 6px; }
.buy-card .bd { font-size: 12px; color: var(--text-2); line-height: 1.6; }
</style>
