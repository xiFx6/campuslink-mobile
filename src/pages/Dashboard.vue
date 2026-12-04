<template>
  <div class="dash">
    <div class="dash-header">
      <RouterLink class="back" to="/profile">← 返回学生端</RouterLink>
      <h1>园集 CampusLink 校园生态实时数据大屏</h1>
      <div class="sub">实名社交 · 闲置循环 · 文创孵化 · 社团活动 一体化监测</div>
      <div class="clock">数据更新时间：2026-11-29 09:41:26</div>
    </div>

    <div class="dash-body">
      <!-- 左列 -->
      <div class="dash-col">
        <div class="panel">
          <h3>核心指标总览</h3>
          <div class="kpi-grid">
            <div class="kpi"><div class="num blue">3,842</div><div class="label">全校累计注册（人）</div><div class="delta">▲ 今日新增 126</div></div>
            <div class="kpi"><div class="num">618</div><div class="label">今日发帖总量</div><div class="delta">▲ 较昨日 +18.4%</div></div>
            <div class="kpi"><div class="num green">1,296</div><div class="label">闲置累计交易（笔）</div><div class="delta">▲ 今日成交 47 笔</div></div>
            <div class="kpi"><div class="num purple">68.5%</div><div class="label">文创项目平均达成率</div><div class="delta">▲ 3 个项目即将达标</div></div>
          </div>
        </div>

        <div class="panel flex1">
          <h3>各学院注册人数排行</h3>
          <div class="bar-chart">
            <div class="bar-item" v-for="d in colleges" :key="d.name">
              <div class="bar" :style="{ height: d.h + '%' }"><span class="v">{{ d.value }}</span></div>
              <span class="name">{{ d.name }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 中列 -->
      <div class="dash-col">
        <div class="panel h300">
          <h3>近 7 日平台活跃度趋势</h3>
          <div class="legend"><span><i class="lg blue"></i>发帖量</span><span><i class="lg yellow"></i>交易 + 活动热度</span></div>
          <svg class="line-chart" viewBox="0 0 500 220" preserveAspectRatio="none">
            <g stroke="rgba(96,148,226,.15)" stroke-width="1">
              <line x1="30" y1="40" x2="490" y2="40"/><line x1="30" y1="90" x2="490" y2="90"/>
              <line x1="30" y1="140" x2="490" y2="140"/><line x1="30" y1="190" x2="490" y2="190"/>
            </g>
            <polyline fill="none" stroke="#5FA8FF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"
              points="50,160 120,135 190,145 260,105 330,88 400,98 470,60"/>
            <polyline fill="none" stroke="#FFD66B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"
              points="50,180 120,165 190,138 260,150 330,112 400,85 470,72"/>
            <g fill="#5FA8FF">
              <circle cx="50" cy="160" r="4"/><circle cx="120" cy="135" r="4"/><circle cx="190" cy="145" r="4"/>
              <circle cx="260" cy="105" r="4"/><circle cx="330" cy="88" r="4"/><circle cx="400" cy="98" r="4"/><circle cx="470" cy="60" r="4"/>
            </g>
            <g fill="#9FB6DE" font-size="11" text-anchor="middle">
              <text x="50" y="212">周一</text><text x="120" y="212">周二</text><text x="190" y="212">周三</text>
              <text x="260" y="212">周四</text><text x="330" y="212">周五</text><text x="400" y="212">周六</text><text x="470" y="212">周日</text>
            </g>
          </svg>
        </div>

        <div class="rank-two flex1">
          <div class="panel">
            <h3>热门圈子活跃度 TOP5</h3>
            <div class="rank-list">
              <div class="rank-item" v-for="(r, i) in circleRank" :key="r.name">
                <span class="rk">{{ i + 1 }}</span><span class="rname">{{ r.name }}</span>
                <span class="rbar"><i :style="{ width: r.w + '%' }"></i></span><span class="rval">{{ r.value }}</span>
              </div>
            </div>
          </div>
          <div class="panel">
            <h3>热门活动热度 TOP5</h3>
            <div class="rank-list">
              <div class="rank-item" v-for="(r, i) in actRank" :key="r.name">
                <span class="rk">{{ i + 1 }}</span><span class="rname">{{ r.name }}</span>
                <span class="rbar"><i :style="{ width: r.w + '%' }"></i></span><span class="rval">{{ r.value }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右列 -->
      <div class="dash-col">
        <div class="panel h300">
          <h3>热门搜索词云</h3>
          <div class="wordcloud">
            <span class="w1">考研</span><span class="w2">篮球</span><span class="w3">闲置教材</span>
            <span class="w4">明信片</span><span class="w2">校徽文创</span><span class="w3">耳机</span>
            <span class="w4">帆布包</span><span class="w1">搭子</span><span class="w3">招新</span>
            <span class="w4">摄影</span><span class="w2">钥匙扣</span><span class="w4">自习室</span>
            <span class="w3">二手键盘</span><span class="w4">社团</span>
          </div>
        </div>

        <div class="panel flex1">
          <h3>文创项目众筹达成率</h3>
          <div class="rank-list">
            <div class="rank-item" v-for="(r, i) in crowdRank" :key="r.name">
              <span class="rk">{{ i + 1 }}</span><span class="rname">{{ r.name }}</span>
              <span class="rbar"><i :style="{ width: r.w + '%' }"></i></span><span class="rval">{{ r.value }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="ticker">
      <span class="label">实时动态</span>
      <div class="scroll"><div class="scroll-inner">
        <span>💬 计算机学院 王同学 发布新帖《求一份组成原理复习资料》</span>
        <span>📦 一笔闲置教材交易在东校门完成成交</span>
        <span>🎁 文创项目《植物图鉴帆布袋》众筹达成 91%，即将截单</span>
        <span>📅 篮球协会发布新生友谊赛活动，剩余 28 个名额</span>
        <span>💬 外语学院 苏同学 的摄影帖获得 96 次点赞</span>
        <span>📦 求购区新增：二手自行车、宿舍收纳架</span>
      </div></div>
    </div>
  </div>
</template>

<script setup>
const colleges = [
  { name: '计算机', value: 862, h: 88 }, { name: '艺设', value: 720, h: 74 },
  { name: '机电', value: 648, h: 67 }, { name: '外语', value: 590, h: 61 },
  { name: '环境', value: 466, h: 48 }, { name: '经管', value: 430, h: 44 }
]
const circleRank = [
  { name: '食堂美食圈', value: 2047, w: 96 }, { name: '考研互助圈', value: 1284, w: 78 },
  { name: '光影摄影圈', value: 862, w: 55 }, { name: '篮球校队圈', value: 531, w: 38 },
  { name: '手作文创圈', value: 419, w: 30 }
]
const actRank = [
  { name: '考研经验分享会', value: 120, w: 92 }, { name: '记者团招新', value: 64, w: 64 },
  { name: '新生篮球友谊赛', value: 52, w: 52 }, { name: '社团招新市集', value: 46, w: 46 },
  { name: '蜡牌 DIY 体验课', value: 18, w: 18 }
]
const crowdRank = [
  { name: '植物图鉴帆布袋', value: '91%', w: 91 }, { name: '校园光影明信片', value: '72%', w: 72 },
  { name: '徽章套装', value: '63%', w: 63 }, { name: '立牌盲盒', value: '45%', w: 45 },
  { name: '手绘笔记本', value: '38%', w: 38 }
]
</script>

<style scoped>
.dash { padding: 18px 26px 22px; display: flex; flex-direction: column; height: 100vh;
  background: radial-gradient(ellipse at top, #12213F 0%, #08101F 60%, #050B16 100%); color: #E6EEFF; }
.dash-header { text-align: center; position: relative; padding: 6px 0 16px; }
.dash-header h1 { font-size: 30px; letter-spacing: 6px; font-weight: 800;
  background: linear-gradient(180deg, #fff, #8FC1FF); -webkit-background-clip: text; background-clip: text; color: transparent; }
.dash-header .sub { font-size: 13px; color: #7E97C4; margin-top: 6px; letter-spacing: 2px; }
.dash-header .clock { position: absolute; right: 0; top: 14px; font-size: 14px; color: #8FB4EE; }
.dash-header .back { position: absolute; left: 0; top: 14px; font-size: 14px; color: #8FB4EE; }
.dash-body { flex: 1; display: grid; grid-template-columns: 1.05fr 1.5fr 1.05fr; gap: 18px; min-height: 0; }
.dash-col { display: flex; flex-direction: column; gap: 18px; min-height: 0; }
.flex1 { flex: 1; } .h300 { height: 300px; }

.panel { background: linear-gradient(160deg, rgba(30,52,92,.55), rgba(16,29,54,.45));
  border: 1px solid rgba(96,148,226,.22); border-radius: 16px; padding: 16px 18px; position: relative; }
.panel h3 { font-size: 15px; color: #BFD7FF; margin-bottom: 14px; font-weight: 600; letter-spacing: 1px; }
.panel h3::before { content: "▍"; color: #4F8FE8; }

.kpi-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.kpi { background: rgba(20,38,72,.6); border: 1px solid rgba(96,148,226,.18); border-radius: 14px; padding: 16px; text-align: center; }
.kpi .num { font-size: 30px; font-weight: 800; color: #FFD66B; }
.kpi .num.blue { color: #5FA8FF; } .kpi .num.green { color: #4FE0A8; } .kpi .num.purple { color: #B79CFF; }
.kpi .label { font-size: 13px; color: #9FB6DE; margin-top: 6px; }
.kpi .delta { font-size: 12px; margin-top: 4px; color: #4FE0A8; }

.bar-chart { display: flex; align-items: flex-end; gap: 12px; height: 220px; padding-top: 10px; }
.bar-item { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; height: 100%; justify-content: flex-end; }
.bar { width: 60%; border-radius: 6px 6px 0 0; background: linear-gradient(180deg, #5FA8FF, #2E5DB8); position: relative; }
.bar .v { position: absolute; top: -20px; left: 50%; transform: translateX(-50%); font-size: 11px; color: #BFD7FF; }
.bar-item .name { font-size: 11px; color: #9FB6DE; }

.legend { display: flex; gap: 18px; font-size: 12px; color: #9FB6DE; margin-bottom: 10px; }
.lg { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 5px; }
.lg.blue { background: #5FA8FF; } .lg.yellow { background: #FFD66B; }
.line-chart { width: 100%; height: 260px; }

.wordcloud { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; justify-content: center; height: 240px; }
.wordcloud span { color: #8FC1FF; }
.w1 { font-size: 30px; font-weight: 800; } .w2 { font-size: 24px; font-weight: 700; color: #FFD66B; }
.w3 { font-size: 19px; font-weight: 600; } .w4 { font-size: 15px; }

.rank-two { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.rank-list { display: flex; flex-direction: column; gap: 12px; }
.rank-item { display: flex; align-items: center; gap: 12px; }
.rk { width: 22px; height: 22px; border-radius: 7px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; background: #1E345C; color: #9FB6DE; }
.rank-item:nth-child(1) .rk { background: #FFD66B; color: #5A4400; }
.rank-item:nth-child(2) .rk { background: #C9D6EC; color: #33415C; }
.rank-item:nth-child(3) .rk { background: #E8A87C; color: #5A2E00; }
.rname { flex: 1; font-size: 13px; }
.rbar { width: 90px; height: 8px; background: #16264A; border-radius: 4px; overflow: hidden; }
.rbar i { display: block; height: 100%; border-radius: 4px; background: linear-gradient(90deg, #4F8FE8, #5FA8FF); }
.rval { font-size: 12px; color: #BFD7FF; width: 44px; text-align: right; }

.ticker { margin-top: 18px; height: 40px; border-radius: 12px; background: rgba(20,38,72,.55);
  border: 1px solid rgba(96,148,226,.2); display: flex; align-items: center; overflow: hidden; gap: 10px; padding: 0 18px; }
.ticker .label { color: #FFD66B; font-size: 13px; font-weight: 700; flex-shrink: 0; }
.ticker .scroll { flex: 1; overflow: hidden; }
.scroll-inner { display: inline-block; white-space: nowrap; animation: roll 28s linear infinite; font-size: 13px; color: #BFD7FF; }
.scroll-inner span { margin-right: 48px; }
@keyframes roll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
</style>
