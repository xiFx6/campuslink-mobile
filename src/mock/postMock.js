/**
 * 圈子帖子 mock 数据层
 * 用 localStorage 扮演数据库，函数签名按真实接口设计
 * 以后接后端：把每个函数内部换成 axios 调用，页面代码一行都不用改
 */

const POSTS_KEY = 'mock_circle_posts'
const DELAY = 300 // 模拟网络延迟，方便看 loading

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------- 当前登录用户（mock） ---------- */
/** 与 src/pages/Profile.vue 的「我的」页保持一致：
 *  名字 = Profile.vue 第 7 行的「刘同学」
 *  头像 = Profile.vue 第 5 行的文字头像「刘」（没有图片地址），
 *         这里留空，页面会走 name[0] 的文字头像兜底，渲染出同样的「刘」 */
export const CURRENT_USER = {
  id: 1001,
  name: '刘同学',
  avatar: ''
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
    createdAt: '2026-12-04 09:12:00',
    comments: [
      { id: 91001, author: { id: 3001, name: '溪溪', avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=xixi' }, content: '四楼靠窗那排还有两个空位，快过来。', createdAt: '2026-12-04 09:20:11' },
      { id: 91002, author: { id: 3002, name: '阿泽', avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=aze' }, content: '刚路过，五楼倒是挺空的。', createdAt: '2026-12-04 09:26:40' },
      { id: 91003, author: { id: 3003, name: '林小舟', avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=linxz' }, content: '好的，我这就过去，谢谢！', createdAt: '2026-12-04 09:31:02' }
    ]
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
    createdAt: '2026-12-03 20:40:00',
    comments: [
      { id: 92001, author: { id: 3001, name: '溪溪', avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=xixi' }, content: '投桌游一票，剧本杀也行。', createdAt: '2026-12-03 21:05:18' }
    ]
  }
]

/* ---------- 内部读写 ---------- */

/** 作者归一化：老数据可能是字符串，回退成当前用户 */
function normalizeAuthor(a) {
  return a && typeof a === 'object'
    ? { id: a.id, name: a.name, avatar: a.avatar }
    : { ...CURRENT_USER }
}

/** 回复归一化：replyTo 记录被回复人名字 */
function normalizeReply(r) {
  return {
    id: r.id,
    author: normalizeAuthor(r.author),
    content: r.content ?? '',
    createdAt: r.createdAt ?? '',
    replyTo: r.replyTo ?? null
  }
}

/** 顶层评论归一化：老数据没有 replies，补成空数组 */
function normalizeComment(c) {
  return {
    id: c.id,
    author: normalizeAuthor(c.author),
    content: c.content ?? '',
    createdAt: c.createdAt ?? '',
    replies: Array.isArray(c.replies) ? c.replies.map(normalizeReply) : []
  }
}

/**
 * 统一帖子字段。老数据（缺 comments 等字段）读出来时自动补齐，
 * 保证对外始终是同一套结构。
 */
function normalizePost(p) {
  const author = normalizeAuthor(p.author)

  // 投票选项补齐唯一 id：同名选项必须能区分开。
  // 老数据没有 id，用 `${name}_${index}` 按位置稳定生成，反复读取不会变。
  const voteOptions = (Array.isArray(p.voteOptions) ? p.voteOptions : []).map((o, index) => ({
    id: o.id != null ? o.id : `${o.name}_${index}`,
    name: o.name ?? '',
    count: Number(o.count) || 0
  }))

  // 每人可投次数：老数据缺省 1 票/人
  const maxVotesPerUser =
    Number.isFinite(p.maxVotesPerUser) && p.maxVotesPerUser >= 1
      ? Math.floor(p.maxVotesPerUser)
      : 1

  // 我的投票记录：{ [optionId]: count }
  const myVotes = {}
  const rawMyVotes =
    p.myVotes && typeof p.myVotes === 'object' && !Array.isArray(p.myVotes)
      ? p.myVotes
      : {}
  for (const [key, count] of Object.entries(rawMyVotes)) {
    const byId = voteOptions.find((o) => String(o.id) === String(key))
    if (byId) {
      myVotes[byId.id] = Number(count) || 0
      continue
    }
    // 旧版 myVotes 以选项 name 为 key，按 name 反查对应选项的 id 再迁移
    const byName = voteOptions.find((o) => o.name === key)
    if (byName) myVotes[byName.id] = Number(count) || 0
  }

  // 更早一版只有 votedOption 记录投过哪一项，迁移成 1 票
  if (!Object.keys(myVotes).length && p.votedOption) {
    const byName = voteOptions.find((o) => o.name === p.votedOption)
    if (byName) myVotes[byName.id] = 1
  }

  return {
    id: p.id,
    type: p.type ?? 'normal',
    title: p.title ?? '',
    content: p.content ?? '',
    tags: Array.isArray(p.tags) ? p.tags : [],
    images: Array.isArray(p.images) ? p.images : [],
    voteOptions,
    author,
    likeCount: p.likeCount ?? 0,
    commentCount: p.commentCount ?? 0,
    liked: !!p.liked,
    pinned: !!p.pinned,
    votedOption: p.votedOption ?? null,
    maxVotesPerUser,
    myVotes,
    createdAt: p.createdAt ?? '',
    comments: (Array.isArray(p.comments) ? p.comments : []).map(normalizeComment)
  }
}

function readAll() {
  try {
    const raw = localStorage.getItem(POSTS_KEY)
    if (!raw) {
      localStorage.setItem(POSTS_KEY, JSON.stringify(seedPosts))
      return seedPosts.map(normalizePost)
    }
    return JSON.parse(raw).map(normalizePost)
  } catch (e) {
    console.warn('[mock] 数据损坏，重置为种子数据', e)
    return seedPosts.map(normalizePost)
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

/**
 * 按 id 取单条帖子
 * id 可能是路由里的字符串，也可能是数字，统一按字符串比较
 * 找不到返回 null
 */
export async function getPostById(id) {
  await sleep(DELAY)
  if (id === undefined || id === null) return null
  const list = readAll()
  const target = list.find((p) => String(p.id) === String(id))
  return target ?? null
}

/** 发布帖子 */
export async function createPost(payload) {
  await sleep(DELAY)
  const list = readAll()
  const post = normalizePost({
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
    votedOption: null,
    maxVotesPerUser: payload.maxVotesPerUser, // 缺省由 normalizePost 兜底为 1
    myVotes: {},
    createdAt: nowStr(),
    comments: []
  })
  list.unshift(post)
  writeAll(list)
  return post
}

/** 点赞 / 取消点赞 */
export async function toggleLike(id) {
  await sleep(120)
  const list = readAll()
  const target = list.find((p) => String(p.id) === String(id))
  if (!target) return null
  target.liked = !target.liked
  target.likeCount += target.liked ? 1 : -1
  writeAll(list)
  return target
}

/** 置顶 / 取消置顶（管理端用） */
export async function togglePin(id) {
  await sleep(120)
  const list = readAll()
  const target = list.find((p) => String(p.id) === String(id))
  if (!target) return null
  target.pinned = !target.pinned
  writeAll(list)
  return target
}

/**
 * 投票：给指定选项 +1 票
 * 选项按唯一 id 匹配（同名选项也不会串票），myVotes 以 id 为 key
 * 成功返回 { ok: true, post }，失败返回 { ok: false, reason }
 */
export async function vote(postId, optionId) {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((p) => String(p.id) === String(postId))
  if (!target) return { ok: false, reason: 'notfound' }
  const option = target.voteOptions.find((o) => String(o.id) === String(optionId))
  if (!option) return { ok: false, reason: 'notfound' }

  const used = Object.values(target.myVotes || {}).reduce((sum, n) => sum + (Number(n) || 0), 0)
  if (used >= target.maxVotesPerUser) return { ok: false, reason: 'exhausted' }

  option.count = (option.count || 0) + 1
  target.myVotes[option.id] = (target.myVotes[option.id] || 0) + 1
  target.votedOption = option.name
  writeAll(list)
  return { ok: true, post: target }
}

/**
 * 发表评论 / 回复
 * parentCommentId 为空 → 新增顶层评论；有值 → 追加到该顶层评论的 replies
 * replyTo 记录被回复人名字（缺省用父评论作者名）
 * commentCount 顶层 + 回复一起算
 * 成功返回新建的评论/回复对象，失败返回 null
 */
export async function addComment(postId, content, parentCommentId = null, replyTo = null) {
  await sleep(DELAY)
  const text = String(content ?? '').trim()
  if (!text) return null
  const list = readAll()
  const target = list.find((p) => String(p.id) === String(postId))
  if (!target) return null

  const base = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    author: { ...CURRENT_USER },
    content: text,
    createdAt: nowStr()
  }

  if (parentCommentId == null) {
    const comment = { ...base, replies: [] }
    target.comments.push(comment)
    target.commentCount = target.commentCount + 1
    writeAll(list)
    return comment
  }

  const parent = target.comments.find((c) => String(c.id) === String(parentCommentId))
  if (!parent) return null
  const reply = { ...base, replyTo: replyTo ?? parent.author.name }
  parent.replies.push(reply)
  target.commentCount = target.commentCount + 1
  writeAll(list)
  return reply
}

/**
 * 删除评论 / 回复
 * 先按 id 找顶层评论（整条删除，含其 replies），再遍历 replies 找单条回复
 * 同步扣减 commentCount，返回 { ok: true, post } / { ok: false, reason }
 */
export async function deleteComment(postId, commentId) {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((p) => String(p.id) === String(postId))
  if (!target) return { ok: false, reason: 'notfound' }

  const topIndex = target.comments.findIndex((c) => String(c.id) === String(commentId))
  if (topIndex !== -1) {
    const [removed] = target.comments.splice(topIndex, 1)
    const removedCount = 1 + (removed.replies?.length || 0)
    target.commentCount = Math.max(0, target.commentCount - removedCount)
    writeAll(list)
    return { ok: true, post: target }
  }

  for (const parent of target.comments) {
    const replyIndex = parent.replies.findIndex((r) => String(r.id) === String(commentId))
    if (replyIndex !== -1) {
      parent.replies.splice(replyIndex, 1)
      target.commentCount = Math.max(0, target.commentCount - 1)
      writeAll(list)
      return { ok: true, post: target }
    }
  }

  return { ok: false, reason: 'notfound' }
}

/** 删除帖子 */
export async function removePost(id) {
  await sleep(DELAY)
  const list = readAll().filter((p) => String(p.id) !== String(id))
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