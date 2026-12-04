/**
 * 圈子帖子 mock 数据层
 * 用 localStorage 扮演数据库，函数签名按真实接口设计
 * 以后接后端：把每个函数内部换成 axios 调用，页面代码一行都不用改
 */

const POSTS_KEY = 'mock_circle_posts'
const DELAY = 300 // 模拟网络延迟，方便看 loading

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------- 当前登录用户（mock） ---------- */
export const CURRENT_USER = {
  id: 1001,
  name: '刘溪溪',
  avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=liuxixi'
}

/* ---------- 种子数据：第一次打开时自动写入 ---------- */
const seedPosts = [
  {
    id: 9001,
    type: 'normal',
    title: '图书馆四楼现在还有位置吗',
    content: '想问问有没有在图书馆的同学，四楼靠窗那排还有空位吗？我大概十分钟后到。',
    tags: ['#考研搭子'],
    images: [],
    voteOptions: [],
    author: { id: 2001, name: '林小舟', avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=linxz' },
    likeCount: 12,
    commentCount: 3,
    liked: false,
    createdAt: '2026-12-04 09:12:00'
  },
  {
    id: 9002,
    type: 'vote',
    title: '周末团建去哪儿',
    content: '班委在统计，大家投一下，周六下午出发。',
    tags: ['#班级活动'],
    images: [],
    voteOptions: [
      { name: '桌游 + 剧本杀', count: 8 },
      { name: '爬山', count: 3 },
      { name: '看电影', count: 5 }
    ],
    author: { id: 2002, name: '陈一鸣', avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=chenym' },
    likeCount: 5,
    commentCount: 1,
    liked: true,
    createdAt: '2026-12-03 20:40:00'
  }
]

/* ---------- 内部读写 ---------- */
function readAll() {
  try {
    const raw = localStorage.getItem(POSTS_KEY)
    if (!raw) {
      localStorage.setItem(POSTS_KEY, JSON.stringify(seedPosts))
      return [...seedPosts]
    }
    return JSON.parse(raw)
  } catch (e) {
    console.warn('[mock] 数据损坏，重置为种子数据', e)
    return [...seedPosts]
  }
}

function writeAll(list) {
  try {
    localStorage.setItem(POSTS_KEY, JSON.stringify(list))
  } catch (e) {
    // 绝大多数是图片 base64 太多，超出 5MB 配额
    throw new Error('本地存储已满，请减少图片数量或稍后再试')
  }
}

function nowStr() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

/* ---------- 对外接口（照着真实 API 的样子写） ---------- */

/** 分页拉取帖子列表 */
export async function getPosts({ page = 1, pageSize = 10, type = '' } = {}) {
  await sleep(DELAY)
  let list = readAll()
  if (type) list = list.filter((p) => p.type === type)
  const start = (page - 1) * pageSize
  return {
    list: list.slice(start, start + pageSize),
    total: list.length
  }
}

/** 发布帖子 */
export async function createPost(payload) {
  await sleep(DELAY)
  const list = readAll()
  const post = {
    id: Date.now(),
    type: payload.type,
    title: payload.title?.trim() ?? '',
    content: payload.content.trim(),
    tags: payload.tags ?? [],
    images: payload.images ?? [],          // base64 数组
    voteOptions: payload.voteOptions ?? [], // [{ name, count: 0 }]
    author: { ...CURRENT_USER },
    likeCount: 0,
    commentCount: 0,
    liked: false,
    createdAt: nowStr()
  }
  list.unshift(post)
  writeAll(list)
  return post
}

/** 点赞 / 取消点赞 */
export async function toggleLike(id) {
  await sleep(120)
  const list = readAll()
  const target = list.find((p) => p.id === id)
  if (!target) return null
  target.liked = !target.liked
  target.likeCount += target.liked ? 1 : -1
  writeAll(list)
  return target
}

/** 删除帖子 */
export async function removePost(id) {
  await sleep(DELAY)
  const list = readAll().filter((p) => p.id !== id)
  writeAll(list)
  return true
}

/** 清空 mock 数据（调试用） */
export function resetMockPosts() {
  localStorage.removeItem(POSTS_KEY)
}

/** 未发布成功时暂存草稿（可选） */
const DRAFT_KEY = 'mock_post_draft'
export function saveDraft(data) {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(data))
}
export function readDraft() {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')
  } catch {
    return null
  }
}
export function clearDraft() {
  localStorage.removeItem(DRAFT_KEY)
}