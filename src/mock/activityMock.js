/**
 * 社团活动 mock 数据层
 * 用 localStorage 扮演数据库，函数签名按真实接口设计
 * 状态机：pending → recruiting / rejected → (重提) pending
 *        recruiting → ended(到期自动或管理员手动) / cancelled(发布者手动)
 *        recruiting + 名额满 → 展示为 full（派生状态，不改存储）
 *
 * logs: 不可变操作记录（提交/重提/通过/驳回/结束/自动结束/取消/管理员修改）
 */
import { CURRENT_USER } from './postMock.js'

const ACTIVITIES_KEY = 'mock_activities'
const DELAY = 300

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** 管理员身份（审核操作的操作者） */
export const ADMIN_USER = { id: 9001, name: '管理员' }
const SYSTEM_USER = { id: 0, name: '系统' }

export const STATE_TEXT = {
  pending: '待审核',
  recruiting: '招募中',
  full: '已满员',
  rejected: '已驳回',
  ended: '已结束',
  cancelled: '已取消'
}

export const LOG_TEXT = {
  submit: '提交审核',
  resubmit: '重新提交',
  approve: '审核通过',
  reject: '审核驳回',
  end: '手动结束',
  auto_end: '到期自动结束',
  cancel: '活动取消',
  edit: '管理员修改'
}

/** 名额是否已满 */
export const isFull = (a) => a.quota > 0 && a.joined >= a.quota

/** 当前展示状态：recruiting 且满员 → full */
export function activityState(a) {
  if (!a) return ''
  if (a.status === 'recruiting') return isFull(a) ? 'full' : 'recruiting'
  return a.status
}

const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const pad = (n) => String(n).padStart(2, '0')
const hhmm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

/** 时间展示：12月12日 周六 18:30 - 20:00 */
export function formatActivityTime(a) {
  if (!a?.startAt) return ''
  const s = new Date(a.startAt)
  if (Number.isNaN(s.getTime())) return a.startAt
  const day = `${s.getMonth() + 1}月${s.getDate()}日 ${WEEK[s.getDay()]}`
  if (!a.endAt) return `${day} ${hhmm(s)}`
  const e = new Date(a.endAt)
  if (Number.isNaN(e.getTime())) return `${day} ${hhmm(s)}`
  return `${day} ${hhmm(s)} - ${hhmm(e)}`
}

function nowStr() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function makeLog(action, operator, note = '') {
  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    action,
    operator: { id: operator.id, name: operator.name },
    note,
    createdAt: nowStr()
  }
}

/* ---------- 现场签到码 ---------- */
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** 生成 6 位签到码（去掉易混字符 I/O/0/1） */
function genCheckInCode() {
  let s = ''
  for (let i = 0; i < 6; i += 1) {
    s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]
  }
  return s
}

/* ---------- 种子数据 ---------- */
const seedActivities = [
  {
    id: 1,
    title: '新生篮球友谊赛 · 学院联队对抗',
    type: '赛事',
    tone: 'purple',
    cover: '',
    startAt: '2026-12-12T18:30:00',
    endAt: '2026-12-12T20:00:00',
    place: '体育馆 1 号场',
    org: '篮球协会',
    quota: 80,
    desc: '院级友谊赛，现场提供饮用水与裁判，欢迎观赛助威，报名后凭签到码入场。',
    status: 'recruiting',
    rejectReason: '',
    author: { id: 2101, name: '篮球协会', avatar: '' },
    createdAt: '2026-12-01 10:00:00',
    participants: [
      { userId: 3001, name: '张三', avatar: '', joinedAt: '2026-12-02 09:10:00', signInAt: null },
      { userId: 3002, name: '李四', avatar: '', joinedAt: '2026-12-02 10:25:00', signInAt: null },
      { userId: 3003, name: '王五', avatar: '', joinedAt: '2026-12-02 14:03:00', signInAt: null },
      { userId: 3004, name: '赵六', avatar: '', joinedAt: '2026-12-03 08:40:00', signInAt: null },
      { userId: 3005, name: '孙七', avatar: '', joinedAt: '2026-12-03 19:12:00', signInAt: null },
      { userId: 3006, name: '周八', avatar: '', joinedAt: '2026-12-04 11:50:00', signInAt: null }
    ],
    logs: [
      { id: 'L1', action: 'submit', operator: { id: 2101, name: '篮球协会' }, note: '提交活动，等待审核', createdAt: '2026-12-01 10:00:00' },
      { id: 'L2', action: 'approve', operator: { id: 9001, name: '管理员' }, note: '材料齐全，通过', createdAt: '2026-12-01 15:20:00' }
    ]
  },
  {
    id: 2,
    title: '考研经验分享会：复试与导师选择',
    type: '讲座',
    tone: 'green',
    cover: '',
    startAt: '2026-12-08T14:00:00',
    endAt: '2026-12-08T16:00:00',
    place: '教学楼 A201',
    org: '学业发展社',
    quota: 150,
    desc: '邀请上岸学长学姐分享复试流程、导师联系与简历准备经验。',
    status: 'recruiting',
    rejectReason: '',
    author: { id: 2102, name: '学业发展社', avatar: '' },
    createdAt: '2026-11-28 09:30:00',
    participants: [
      { userId: 3007, name: '陈一鸣', avatar: '', joinedAt: '2026-11-29 09:00:00', signInAt: null },
      { userId: 3008, name: '林小舟', avatar: '', joinedAt: '2026-11-29 15:30:00', signInAt: null },
      { userId: 3009, name: '苏同学', avatar: '', joinedAt: '2026-11-30 10:10:00', signInAt: null },
      { userId: 3010, name: '阿泽', avatar: '', joinedAt: '2026-12-01 20:45:00', signInAt: null }
    ],
    logs: [
      { id: 'L3', action: 'submit', operator: { id: 2102, name: '学业发展社' }, note: '提交活动，等待审核', createdAt: '2026-11-28 09:30:00' },
      { id: 'L4', action: 'approve', operator: { id: 9001, name: '管理员' }, note: '通过', createdAt: '2026-11-28 14:05:00' }
    ]
  },
  {
    id: 3,
    title: '手作体验课：校园主题蜡牌 DIY',
    type: '团建',
    tone: 'warm',
    cover: '',
    startAt: '2026-11-20T19:00:00',
    endAt: '2026-11-20T20:30:00',
    place: '创客空间 302',
    org: '手作文创圈',
    quota: 30,
    desc: '使用校园植物干花制作香薰蜡牌，材料由社团提供。',
    status: 'recruiting',
    rejectReason: '',
    author: { id: 2103, name: '手作文创圈', avatar: '' },
    createdAt: '2026-11-10 15:00:00',
    participants: [
      { userId: 3011, name: '溪溪', avatar: '', joinedAt: '2026-11-12 10:00:00', signInAt: '2026-11-20 18:52:00' },
      { userId: 3012, name: '小满', avatar: '', joinedAt: '2026-11-13 09:20:00', signInAt: '2026-11-20 18:55:00' },
      { userId: 3013, name: '阿泽', avatar: '', joinedAt: '2026-11-14 16:30:00', signInAt: null }
    ],
    logs: [
      { id: 'L5', action: 'submit', operator: { id: 2103, name: '手作文创圈' }, note: '提交活动，等待审核', createdAt: '2026-11-10 15:00:00' },
      { id: 'L6', action: 'approve', operator: { id: 9001, name: '管理员' }, note: '通过', createdAt: '2026-11-11 09:00:00' }
    ]
  },
  {
    id: 4,
    title: '校融媒体中心摄影记者团招新',
    type: '招募',
    tone: 'gray',
    cover: '',
    startAt: '2026-12-15T19:00:00',
    endAt: '2026-12-15T21:00:00',
    place: '团委办公室',
    org: '校记者团',
    quota: 100,
    desc: '负责校园活动摄影与推文配图，提供相机使用培训。',
    status: 'pending',
    rejectReason: '',
    author: { id: 2104, name: '校记者团', avatar: '' },
    createdAt: '2026-12-03 11:20:00',
    participants: [],
    logs: [
      { id: 'L7', action: 'submit', operator: { id: 2104, name: '校记者团' }, note: '提交活动，等待审核', createdAt: '2026-12-03 11:20:00' }
    ]
  }
]

/* ---------- 内部读写 ---------- */
function normalizeLog(l) {
  return {
    id: l.id,
    action: l.action ?? 'edit',
    operator: l.operator && typeof l.operator === 'object'
      ? { id: l.operator.id, name: l.operator.name }
      : { id: 0, name: '系统' },
    note: l.note ?? '',
    createdAt: l.createdAt ?? ''
  }
}

function normalizeParticipant(p) {
  return {
    userId: p.userId ?? p.id ?? 0,
    name: p.name ?? '匿名用户',
    avatar: p.avatar ?? '',
    joinedAt: p.joinedAt ?? '',
    signInAt: p.signInAt ?? null
  }
}

function normalizeActivity(a) {
  const author =
    a.author && typeof a.author === 'object'
      ? { id: a.author.id, name: a.author.name, avatar: a.author.avatar }
      : { ...CURRENT_USER }

  const participants = (Array.isArray(a.participants) ? a.participants : []).map(normalizeParticipant)

  // 兼容旧数据：以前只有 joinedByMe 标记，没有名单时把自己补进报名名单
  if (!participants.length && a.joinedByMe) {
    participants.push({
      userId: CURRENT_USER.id,
      name: CURRENT_USER.name,
      avatar: CURRENT_USER.avatar,
      joinedAt: a.createdAt || nowStr(),
      signInAt: null
    })
  }

  return {
    id: a.id,
    title: a.title ?? '',
    type: a.type ?? '活动',
    tone: a.tone ?? '',
    cover: a.cover ?? '',
    checkInCode: a.checkInCode ?? '',
    startAt: a.startAt ?? '',
    endAt: a.endAt ?? '',
    place: a.place ?? '',
    org: a.org ?? '',
    desc: a.desc ?? '',
    quota: Number(a.quota) || 0,
    participants,
    joined: participants.length,
    joinedByMe: participants.some((p) => String(p.userId) === String(CURRENT_USER.id)),
    status: a.status ?? 'recruiting',
    rejectReason: a.rejectReason ?? '',
    author,
    createdAt: a.createdAt ?? '',
    logs: Array.isArray(a.logs) ? a.logs.map(normalizeLog) : []
  }
}

/** 到期的招募中活动：落库为 ended，并补一条系统记录 */
function syncExpired(rawList) {
  let changed = false
  const now = Date.now()
  for (const a of rawList) {
    if (a.status === 'recruiting' && a.endAt) {
      const end = new Date(a.endAt).getTime()
      if (!Number.isNaN(end) && end <= now) {
        a.status = 'ended'
        a.logs = Array.isArray(a.logs) ? a.logs : []
        a.logs.push(makeLog('auto_end', SYSTEM_USER, '到达截止时间，系统自动结束'))
        changed = true
      }
    }
  }
  return changed
}

/** 老数据没有签到码 → 补一个并落库 */
function syncCheckInCodes(rawList) {
  let changed = false
  for (const a of rawList) {
    if (!a.checkInCode) {
      a.checkInCode = genCheckInCode()
      changed = true
    }
  }
  return changed
}

function readAll() {
  try {
    const raw = localStorage.getItem(ACTIVITIES_KEY)
    let list
    if (!raw) {
      list = JSON.parse(JSON.stringify(seedActivities))
      localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(list))
    } else {
      list = JSON.parse(raw)
    }
    // 读取时把到期活动落库、给缺码的活动补签到码（都只写一次）
    const expired = syncExpired(list)
    const coded = syncCheckInCodes(list)
    if (expired || coded) localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(list))
    return list.map(normalizeActivity)
  } catch (e) {
    console.warn('[mock] 活动数据损坏，重置为种子数据', e)
    return seedActivities.map(normalizeActivity)
  }
}

function writeAll(list) {
  try {
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(list))
  } catch (e) {
    throw new Error('本地存储已满，请减少图片或稍后再试')
  }
}

/* ---------- 对外接口 ---------- */

/** 活动列表，可按类型 / 状态过滤 */
export async function getActivities({ type = '', status = '' } = {}) {
  await sleep(DELAY)
  let list = readAll()
  if (type) list = list.filter((a) => a.type === type)
  if (status) list = list.filter((a) => a.status === status)
  return { list, total: list.length }
}

/** 单条活动 */
export async function getActivityById(id) {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((a) => String(a.id) === String(id))
  return target ?? null
}

/** 按现场签到码查活动（扫码签到用） */
export async function getActivityByCheckInCode(code) {
  await sleep(DELAY)
  const text = String(code ?? '').trim().toUpperCase()
  if (!text) return null
  const list = readAll()
  const target = list.find((a) => String(a.checkInCode).toUpperCase() === text)
  return target ?? null
}

/** 发起活动：一律进入待审核 */
export async function createActivity(payload) {
  await sleep(DELAY)
  const list = readAll()
  const activity = normalizeActivity({
    id: Date.now(),
    title: payload.title?.trim() ?? '',
    type: payload.type ?? '活动',
    cover: payload.cover ?? '',
    checkInCode: genCheckInCode(),
    startAt: payload.startAt ?? '',
    endAt: payload.endAt ?? '',
    place: payload.place?.trim() ?? '',
    org: payload.org?.trim() ?? '',
    desc: payload.desc?.trim() ?? '',
    quota: payload.quota,
    joined: 0,
    joinedByMe: false,
    status: 'pending',
    rejectReason: '',
    author: { ...CURRENT_USER },
    createdAt: nowStr(),
    logs: [makeLog('submit', CURRENT_USER, '提交活动，等待审核')]
  })
  list.unshift(activity)
  writeAll(list)
  return activity
}

/** 被驳回后修改并重新提交：回到待审核 */
export async function resubmitActivity(id, payload) {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((a) => String(a.id) === String(id))
  if (!target) return null
  if (target.status !== 'rejected') return null

  target.title = payload.title?.trim() ?? target.title
  target.type = payload.type ?? target.type
  target.startAt = payload.startAt ?? target.startAt
  target.endAt = payload.endAt ?? target.endAt
  target.place = payload.place?.trim() ?? target.place
  target.org = payload.org?.trim() ?? target.org
  target.desc = payload.desc?.trim() ?? target.desc
  target.quota = Number(payload.quota) || target.quota
  if (payload.cover !== undefined) target.cover = payload.cover
  target.status = 'pending'
  target.rejectReason = ''
  target.logs.push(makeLog('resubmit', CURRENT_USER, '修改后重新提交'))
  writeAll(list)
  return target
}

/** 管理员修改活动信息（不改状态，记录一条修改日志） */
export async function updateActivity(id, payload) {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((a) => String(a.id) === String(id))
  if (!target) return null

  target.title = payload.title?.trim() ?? target.title
  target.type = payload.type ?? target.type
  target.org = payload.org?.trim() ?? target.org
  target.place = payload.place?.trim() ?? target.place
  target.startAt = payload.startAt ?? target.startAt
  target.endAt = payload.endAt ?? target.endAt
  target.desc = payload.desc?.trim() ?? target.desc
  target.quota = Number(payload.quota) || target.quota
  if (payload.cover !== undefined) target.cover = payload.cover
  target.logs.push(makeLog('edit', ADMIN_USER, payload.note?.trim() || '管理员修改活动信息'))
  writeAll(list)
  return target
}

/** 审核通过：待审核 → 招募中 */
export async function approveActivity(id, note = '') {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((a) => String(a.id) === String(id))
  if (!target || target.status !== 'pending') return null
  target.status = 'recruiting'
  target.logs.push(makeLog('approve', ADMIN_USER, note.trim() || '审核通过'))
  writeAll(list)
  return target
}

/** 审核驳回：待审核 → 已驳回 */
export async function rejectActivity(id, reason) {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((a) => String(a.id) === String(id))
  if (!target || target.status !== 'pending') return null
  const text = String(reason ?? '').trim() || '不符合活动发布规范'
  target.status = 'rejected'
  target.rejectReason = text
  target.logs.push(makeLog('reject', ADMIN_USER, text))
  writeAll(list)
  return target
}

/** 管理员手动结束活动 */
export async function endActivity(id, note = '') {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((a) => String(a.id) === String(id))
  if (!target) return null
  if (!['recruiting', 'pending'].includes(target.status)) return null
  target.status = 'ended'
  target.logs.push(makeLog('end', ADMIN_USER, note.trim() || '管理员手动结束活动'))
  writeAll(list)
  return target
}

/** 报名：招募中且未满员才可 */
export async function joinActivity(id) {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((a) => String(a.id) === String(id))
  if (!target) return { ok: false, reason: 'notfound' }
  if (target.joinedByMe) return { ok: false, reason: 'joined' }
  if (target.status === 'ended') return { ok: false, reason: 'ended' }
  if (target.status === 'cancelled') return { ok: false, reason: 'cancelled' }
  if (target.status !== 'recruiting') return { ok: false, reason: target.status }
  if (isFull(target)) return { ok: false, reason: 'full' }

  target.participants.push({
    userId: CURRENT_USER.id,
    name: CURRENT_USER.name,
    avatar: CURRENT_USER.avatar,
    joinedAt: nowStr(),
    signInAt: null
  })
  target.joined = target.participants.length
  target.joinedByMe = true
  writeAll(list)
  return { ok: true, activity: target }
}

/** 取消报名 */
export async function quitActivity(id) {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((a) => String(a.id) === String(id))
  if (!target) return { ok: false, reason: 'notfound' }
  if (!target.joinedByMe) return { ok: false, reason: 'notjoined' }
  if (target.status !== 'recruiting') return { ok: false, reason: target.status }

  const index = target.participants.findIndex((p) => String(p.userId) === String(CURRENT_USER.id))
  if (index !== -1) target.participants.splice(index, 1)
  target.joined = target.participants.length
  target.joinedByMe = false
  writeAll(list)
  return { ok: true, activity: target }
}

/** 报名者自助签到：活动未结束时一次有效 */
export async function signInActivity(id) {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((a) => String(a.id) === String(id))
  if (!target) return { ok: false, reason: 'notfound' }

  const me = target.participants.find((p) => String(p.userId) === String(CURRENT_USER.id))
  if (!me) return { ok: false, reason: 'notjoined' }
  if (me.signInAt) return { ok: false, reason: 'signed' }
  if (target.status !== 'recruiting') return { ok: false, reason: target.status }

  me.signInAt = nowStr()
  writeAll(list)
  return { ok: true, activity: target }
}

/** 管理员补签 / 撤销签到 */
export async function setSignIn(id, userId, checked) {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((a) => String(a.id) === String(id))
  if (!target) return null
  const person = target.participants.find((p) => String(p.userId) === String(userId))
  if (!person) return null
  person.signInAt = checked ? nowStr() : null
  writeAll(list)
  return target
}

/** 报名/签到统计 */
export function participantStats(a) {
  const list = a?.participants || []
  const signed = list.filter((p) => p.signInAt).length
  return { total: list.length, signed, unsigned: list.length - signed }
}

/** 发布者手动取消活动 */
export async function cancelActivity(id) {
  await sleep(DELAY)
  const list = readAll()
  const target = list.find((a) => String(a.id) === String(id))
  if (!target) return null
  target.status = 'cancelled'
  target.logs.push(makeLog('cancel', target.author ?? CURRENT_USER, '发布者取消活动'))
  writeAll(list)
  return target
}
