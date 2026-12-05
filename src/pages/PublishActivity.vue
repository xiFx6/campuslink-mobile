<template>
  <div>
    <div class="navbar">
      <RouterLink class="back" to="/activity">‹</RouterLink>
      <span class="title">{{ isEdit ? '编辑活动' : '创建社团活动' }}</span>
      <span class="nav-action" @click="submit">{{ isEdit ? '重新提交' : '提交审核' }}</span>
    </div>

    <div class="form">
      <div class="upload-box">
        <label v-if="form.cover" class="up-item cover-preview">
          <img :src="form.cover" alt="" />
          <span class="del" @click.prevent="form.cover = ''">×</span>
        </label>
        <label v-else class="up-item">
          <input ref="fileRef" class="file-input" type="file" accept="image/*" @change="onFileChange" />
          ＋
        </label>
        <div class="upload-tip">上传活动封面（选填，会自动压缩）</div>
      </div>

      <el-input v-model="form.title" placeholder="活动名称" class="field" />
      <el-input v-model="form.org" placeholder="主办社团" class="field" />

      <div class="time-row">
        <el-date-picker
          v-model="form.startAt"
          type="datetime"
          placeholder="开始时间"
          value-format="YYYY-MM-DDTHH:mm:ss"
          class="field half"
        />
        <el-date-picker
          v-model="form.endAt"
          type="datetime"
          placeholder="结束时间（截止报名）"
          value-format="YYYY-MM-DDTHH:mm:ss"
          class="field half"
        />
      </div>

      <el-input v-model="form.place" placeholder="活动地点" class="field" />
      <el-input-number v-model="form.quota" :min="1" :max="9999" placeholder="报名上限人数" class="field" />

      <el-select v-model="form.type" placeholder="活动类型" class="field">
        <el-option label="讲座" value="讲座" />
        <el-option label="赛事" value="赛事" />
        <el-option label="招新" value="招新" />
        <el-option label="团建" value="团建" />
        <el-option label="其他" value="其他" />
      </el-select>

      <el-input v-model="form.desc" type="textarea" rows="4" placeholder="活动简介、面向人群、注意事项" class="field" />

      <div class="tip">提交后进入审核队列，通过后才会在活动列表展示并开放报名。</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createActivity, resubmitActivity, getActivityById } from '@/mock/activityMock'
import { CURRENT_USER } from '@/mock/postMock'
import { compressImage } from '@/utils/image'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.query.id)
const editing = ref(null)
const submitting = ref(false)
const fileRef = ref(null)

const form = ref({
  title: '',
  org: '',
  type: '',
  cover: '',
  startAt: '',
  endAt: '',
  place: '',
  quota: 30,
  desc: ''
})

const onFileChange = async (e) => {
  const file = (e.target.files || [])[0]
  if (!file) return
  try {
    const { base64 } = await compressImage(file, { maxSize: 1080, quality: 0.7 })
    form.value.cover = base64
  } catch (err) {
    ElMessage.error(err.message || '图片处理失败')
  } finally {
    if (fileRef.value) fileRef.value.value = ''
  }
}

onMounted(async () => {
  if (!route.query.id) return
  const data = await getActivityById(route.query.id)
  if (!data || data.author.id !== CURRENT_USER.id || data.status !== 'rejected') {
    ElMessage.warning('该活动当前不可编辑')
    return router.replace('/activity')
  }
  editing.value = data
  form.value = {
    title: data.title,
    org: data.org,
    type: data.type,
    cover: data.cover,
    startAt: data.startAt,
    endAt: data.endAt,
    place: data.place,
    quota: data.quota,
    desc: data.desc
  }
})

const validate = () => {
  if (!form.value.title.trim()) return '请填写活动名称'
  if (!form.value.org.trim()) return '请填写主办社团'
  if (!form.value.type) return '请选择活动类型'
  if (!form.value.startAt) return '请选择开始时间'
  if (!form.value.endAt) return '请选择结束时间'
  if (new Date(form.value.endAt).getTime() <= new Date(form.value.startAt).getTime()) {
    return '结束时间必须晚于开始时间'
  }
  if (!form.value.place.trim()) return '请填写活动地点'
  if (!form.value.quota || Number(form.value.quota) < 1) return '报名上限至少为 1 人'
  if (!form.value.desc.trim()) return '请填写活动简介'
  return ''
}

const submit = async () => {
  if (submitting.value) return
  const error = validate()
  if (error) return ElMessage.warning(error)

  submitting.value = true
  try {
    const payload = {
      title: form.value.title,
      org: form.value.org,
      type: form.value.type,
      cover: form.value.cover,
      startAt: form.value.startAt,
      endAt: form.value.endAt,
      place: form.value.place,
      quota: Number(form.value.quota),
      desc: form.value.desc
    }

    if (isEdit.value && editing.value) {
      const updated = await resubmitActivity(editing.value.id, payload)
      if (!updated) return ElMessage.warning('提交失败，该活动可能已不在驳回状态')
      ElMessage.success('已重新提交，等待管理员审核')
    } else {
      await createActivity(payload)
      ElMessage.success('活动已提交，等待管理员审核')
    }
    router.replace('/activity')
  } catch (e) {
    ElMessage.error(e.message || '提交失败，请稍后再试')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.form { padding: 16px; }
.upload-box { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.up-item { width: 76px; height: 76px; border-radius: 14px; background: #F4F6FB; display: flex; align-items: center; justify-content: center; font-size: 26px; color: var(--text-3); position: relative; overflow: hidden; flex-shrink: 0; cursor: pointer; }
.cover-preview img { width: 100%; height: 100%; object-fit: cover; }
.cover-preview .del { position: absolute; top: 3px; right: 3px; width: 18px; height: 18px; line-height: 16px; text-align: center; border-radius: 50%; background: rgba(0,0,0,.55); color: #fff; font-size: 12px; }
.file-input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.upload-tip { font-size: 12px; color: var(--text-3); }
.field { margin-bottom: 14px; }
.field :deep(.el-select) { width: 100%; }
.time-row { display: flex; gap: 10px; }
.half { flex: 1; min-width: 0; }
.half :deep(.el-date-editor) { width: 100%; }
.form :deep(.el-input-number) { width: 100%; }
.tip { font-size: 12px; color: var(--text-3); line-height: 1.6; margin-top: 4px; }
</style>
