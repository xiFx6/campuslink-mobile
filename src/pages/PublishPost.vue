<template>
  <div class="publish-wrap">
    <div class="navbar">
      <span class="back" @click="$router.back()"><</span>
      <span class="title">发布帖子</span>
      <span class="submit" @click="handleSubmit">发布</span>
    </div>

    <div class="form-card">
      <!-- 标题区 -->
      <div class="title-section">
        <input
          v-model="form.title"
          placeholder="请输入标题"
          class="input-title"
        />
      </div>

      <!-- 正文区 -->
      <div class="content-section">
        <textarea
          v-model="form.content"
          placeholder="分享你的想法..."
          rows="6"
        ></textarea>
      </div>

      <!-- 图片 -->
      <div class="img-preview">
        <div class="img-box" v-for="(img, idx) in form.imgs" :key="idx">
          <img :src="img" />
          <span class="del" @click="form.imgs.splice(idx, 1)">×</span>
        </div>

        <label class="add-img" v-if="form.imgs.length < 9">
          <input
            ref="fileRef"
            type="file"
            accept="image/*"
            multiple
            @change="onFileChange"
          />
          <span class="add-icon">＋</span>
          <span class="add-text">添加图片</span>
        </label>
      </div>

      <!-- 投票 -->
      <div class="vote-section">
        <label class="vote-switch">
          <input v-model="isVote" type="checkbox" />
          <span>开启投票</span>
        </label>

        <div class="vote-options" v-if="isVote">
          <div class="vote-line" v-for="(opt, idx) in voteList" :key="idx">
            <input
              v-model="voteList[idx].label"
              placeholder="请输入投票选项"
            />
            <span class="del" @click="voteList.splice(idx, 1)">删除</span>
          </div>

          <button
            class="add-btn"
            @click="voteList.push({ label: '', pct: 0 })"
          >
            + 添加选项
          </button>

          <div class="vote-max">
            <span class="vote-max-label">每人可投</span>
            <el-input-number v-model="maxVotes" :min="1" :max="9" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createPost } from '@/mock/postMock'
import { compressImage } from '@/utils/image'

const router = useRouter()
const fileRef = ref(null)
const isVote = ref(false)
const maxVotes = ref(1)

const form = ref({
  title: '',
  content: '',
  imgs: []
})

const voteList = ref([
  { label: '', pct: 0 },
  { label: '', pct: 0 }
])

const onFileChange = async (e) => {
  const files = Array.from(e.target.files || [])

  for (const f of files) {
    if (form.value.imgs.length >= 9) break

    try {
      // 压缩后再存：localStorage 只有 5MB，原图 base64 会直接撑爆
      const { base64 } = await compressImage(f, { maxSize: 1080, quality: 0.7 })
      if (form.value.imgs.length < 9) {
        form.value.imgs.push(base64)
      }
    } catch (err) {
      alert(err.message || '图片处理失败')
    }
  }

  if (fileRef.value) {
    fileRef.value.value = ''
  }
}

const handleSubmit = async () => {
  if (!form.value.content.trim()) {
    alert('正文不能为空')
    return
  }

  // 投票选项转成 postMock 的 { id, name, count }，id 保证同名选项也能区分
  const stamp = Date.now()
  const voteOptions = isVote.value
    ? voteList.value
        .filter(v => v.label.trim())
        .map((v, index) => ({ id: `${stamp}_${index}`, name: v.label.trim(), count: 0 }))
    : []

  if (isVote.value && voteOptions.length < 2) {
    alert('投票至少填写两个有效选项')
    return
  }

  // 选项名不能重复，否则票数会串到同一个选项上
  const optionNames = voteOptions.map(v => v.name)
  if (new Set(optionNames).size !== optionNames.length) {
    ElMessage.warning('投票选项不能重名')
    return
  }

  const payload = {
    type: isVote.value ? 'vote' : 'normal',
    title: form.value.title,
    content: form.value.content,
    tags: [],
    images: form.value.imgs, // 已是 compressImage 压缩后的 base64
    voteOptions,
    maxVotesPerUser: isVote.value ? maxVotes.value : 1
  }

  try {
    await createPost(payload)
    alert('发布成功！')
    router.push('/circle')
  } catch (err) {
    alert(err.message || '发布失败，请稍后再试')
  }
}
</script>

<style scoped>
.publish-wrap {
  min-height: 100vh;
  background: #f5f6f8;
}

/* 导航 */
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: #fff;
  border-bottom: 1px solid #eee;
}

.back {
  color: #666;
  font-size: 15px;
}

.title {
  font-size: 16px;
  font-weight: 700;
  color: #111;
}

.submit {
  color: #2f6bff;
  font-size: 15px;
  font-weight: 700;
}

/* 表单卡片 */
.form-card {
  margin: 12px;
  padding: 16px;
  background: #fff;
  border-radius: 16px;
}

/* 标题区 */
.title-section {
  background: #f7f8fa;
  border-radius: 12px;
  padding: 14px 16px;
  border: 1px solid #eef0f4;
}

.input-title {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: 18px;
  font-weight: 700;
  color: #111;
}

.input-title::placeholder {
  color: #bbb;
  font-weight: 600;
}

/* 正文区 */
.content-section {
  margin-top: 12px;
  background: #f7f9ff;
  border-radius: 12px;
  padding: 14px 16px;
  border: 1px solid #e6edff;
}

.content-section textarea {
  width: 100%;
  border: none;
  outline: none;
  resize: none;
  background: transparent;
  font-size: 15px;
  line-height: 1.6;
  color: #333;
}

.content-section textarea::placeholder {
  color: #9aa3b2;
}

/* 图片预览 */
.img-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}

.img-box {
  width: 88px;
  height: 88px;
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  background: #f0f2f5;
}

.img-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.img-box .del {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  line-height: 18px;
  text-align: center;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 13px;
  cursor: pointer;
}

.add-img {
  width: 88px;
  height: 88px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border-radius: 10px;
  background: #f7f8fa;
  border: 1px dashed #d0d7e2;
  color: #888;
  font-size: 12px;
  cursor: pointer;
  position: relative;
}

.add-img input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.add-icon {
  font-size: 20px;
  color: #2f6bff;
}

.add-text {
  font-size: 12px;
  color: #888;
}

/* 投票区 */
.vote-section {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.vote-switch {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 15px;
  color: #333;
}

.vote-options {
  margin-top: 14px;
  padding: 14px;
  background: #f7f9ff;
  border-radius: 12px;
  border: 1px solid #eaf0ff;
}

.vote-line {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.vote-line input {
  flex: 1;
  border: 1px solid #e1e5ee;
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 14px;
  background: #fff;
  outline: none;
}

.vote-line input:focus {
  border-color: #2f6bff;
}

.vote-line .del {
  color: #ff5a5f;
  font-size: 13px;
  padding: 0 4px;
}

.add-btn {
  width: 100%;
  margin-top: 4px;
  padding: 10px 12px;
  border: 1px dashed #2f6bff;
  background: #fff;
  color: #2f6bff;
  border-radius: 10px;
  font-size: 14px;
}

.vote-max {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
  font-size: 14px;
  color: #333;
}
</style>