<template>
  <div>
    <div class="navbar">
      <RouterLink class="back" to="/crowdfund">‹</RouterLink>
      <span class="title">发起文创众筹</span>
      <span class="nav-action" @click="submit">提交审核</span>
    </div>

    <div class="form">
      <div class="upload-box"><div class="up-item">＋</div></div>

      <el-input v-model="form.name" placeholder="文创项目名称" class="field" />
      <el-input v-model="form.targetMoney" placeholder="目标筹款金额（元）" class="field" />
      <el-input v-model="form.day" placeholder="众筹周期（天数）" class="field" />
      <el-input v-model="form.designer" placeholder="设计者（本校学生）" class="field" />
      <el-input v-model="form.desc" type="textarea" rows="4" placeholder="项目介绍、设计理念、样品说明" class="field" />

      <div class="level-wrap">
        <div class="level-title">支持档位设置</div>
        <div class="level-item" v-for="(l, i) in levelList" :key="i">
          <el-input v-model="l.name" placeholder="档位名称" />
          <el-input v-model="l.price" placeholder="价格" />
          <el-input v-model="l.desc" placeholder="档位权益" />
          <button class="del" @click="levelList.splice(i, 1)">×</button>
        </div>
        <button class="btn ghost sm" @click="levelList.push({ name: '', price: '', desc: '' })">＋ 添加档位</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const form = ref({ name: '', targetMoney: '', day: '', designer: '', desc: '' })
const levelList = ref([{ name: '', price: '', desc: '' }, { name: '', price: '', desc: '' }])

const submit = () => {
  if (!form.value.name.trim()) return ElMessage.warning('请填写项目名称')
  if (!form.value.targetMoney) return ElMessage.warning('请填写目标金额')
  ElMessage.success('众筹项目已提交，等待管理员审核')
  router.back()
}
</script>

<style scoped>
.form { padding: 16px; }
.upload-box { display: flex; gap: 10px; margin-bottom: 14px; }
.up-item { width: 76px; height: 76px; border-radius: 14px; background: #F4F6FB; display: flex; align-items: center; justify-content: center; font-size: 26px; color: var(--text-3); }
.field { margin-bottom: 14px; }
.level-wrap { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--line); }
.level-title { font-weight: 600; margin-bottom: 10px; }
.level-item { display: flex; gap: 6px; align-items: center; margin-bottom: 10px; flex-wrap: wrap; }
.level-item .el-input { flex: 1; min-width: 90px; }
.del { background: none; color: var(--red); font-size: 18px; flex-shrink: 0; }
</style>
