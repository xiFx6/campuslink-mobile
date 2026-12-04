// ===== 原型 Mock 数据（后续可替换为接口请求） =====

export const posts = [
  {
    id: 1, author: '林小满', college: '计算机学院', verified: true,
    title: '考研搭子招募！3号楼自习室常驻',
    content: '日均学习 8h，求互相监督打卡，主攻 11408，有意愿的同学评论区留言～ #考研互助 #自习搭子',
    imgs: ['green', '', 'warm'], likes: 128, comments: 36, stars: 42, time: '10分钟前'
  },
  {
    id: 2, author: '苏同学', college: '外国语学院', verified: true,
    title: '今天银杏道的光线绝了',
    content: '分享一组校园秋景，求夸求点评 📸 #校园秋景 #摄影',
    imgs: ['warm', 'green', 'purple'], likes: 96, comments: 24, stars: 31, time: '35分钟前'
  },
  {
    id: 3, author: '王班长', college: '六班', verified: true,
    title: '本周班级团建地点投票',
    content: '选出你最想去的！',
    imgs: [],
    votes: [{ label: '郊野公园野餐', pct: 62 }, { label: '室内桌游轰趴', pct: 28 }, { label: '球类运动局', pct: 10 }],
    likes: 22, comments: 15, stars: 3, time: '1小时前'
  },
  {
    id: 4, author: '陈同学', college: '机电工程学院', verified: false,
    title: '求问图书馆三楼插座哪个位置有空位',
    content: '在线等，挺急的 🙋',
    imgs: [], likes: 5, comments: 47, stars: 3, time: '2小时前'
  }
]

export const idles = [
  { id: 1, title: '九成新考研数学复习全书，含手写笔记', price: 25, origin: 68, quality: '九成新', loc: '东校区', time: '2小时前', tone: 'warm', desc: '课本无大面积笔记，少量划线，附赠期末重点讲义，东校门可自提。' },
  { id: 2, title: '宿舍小煮锅 1.2L，不粘锅', price: 39, origin: 99, quality: '九成新', loc: '西宿舍区', time: '5小时前', tone: 'green', desc: '仅用过三次，不粘内胆，附电源线，宿舍限电环境可使用。' },
  { id: 3, title: '机械键盘 87键 青轴', price: 120, origin: 260, quality: '八成新', loc: '实验楼', time: '昨天', tone: 'purple', desc: '青轴手感清脆，已配静音垫，键帽无油光，可试敲。' },
  { id: 4, title: '通勤自行车，刹车刚保养', price: 150, origin: 320, quality: '八成新', loc: '南门', time: '昨天', tone: 'gray', desc: '带车锁，轮胎胎压充足，适合校园代步，价格可小刀。' },
  { id: 5, title: '全新未拆封英语四级真题卷 2026版', price: 18, origin: 35, quality: '全新', loc: '图书馆', time: '2天前', tone: '', desc: '未拆封，含解析册，备考四级适用。' },
  { id: 6, title: '瑜伽垫 加厚防滑，附收纳绑带', price: 22, origin: 59, quality: '九成新', loc: '体育馆', time: '2天前', tone: 'warm', desc: '8mm 加厚，防滑纹理完好，无破损。' }
]

export const crowdfunds = [
  { id: 1, title: '《四季园·校园光影》明信片套装', team: '艺术与设计学院 · 学生原创团队', raised: 3600, target: 5000, days: 6, backers: 186, tone: 'warm',
    desc: '收录主楼、银杏道、图书馆夜景等 12 张校园手绘插画，众筹达标后统一印制，校内领取。',
    tiers: [ { id: 1, name: '基础档', price: 19, desc: '明信片一套 8 张' }, { id: 2, name: '礼盒档', price: 49, desc: '明信片 + 校徽贴纸 + 信封' }, { id: 3, name: '典藏档', price: 99, desc: '全套 + 手绘签名卡' } ] },
  { id: 2, title: '校徽主题亚克力立牌 & 徽章盲盒', team: '手作文创圈 · 陈同学', raised: 1800, target: 4000, days: 12, backers: 96, tone: 'purple',
    desc: '校徽衍生亚克力立牌与金属徽章盲盒，6 款常规 + 1 款隐藏款。',
    tiers: [ { id: 1, name: '徽章档', price: 29, desc: '随机徽章 1 枚' }, { id: 2, name: '立牌档', price: 59, desc: '亚克力立牌 1 个' } ] },
  { id: 3, title: '校园植物图鉴帆布袋 · 手绘款', team: '环境学院 · 绿植社', raised: 2730, target: 3000, days: 3, backers: 154, tone: 'green',
    desc: '收录校园常见植物手绘图案，加厚帆布，可水洗。',
    tiers: [ { id: 1, name: '帆布袋档', price: 35, desc: '手绘帆布袋 1 个' } ] }
]

export const activities = [
  { id: 1, title: '新生篮球友谊赛 · 学院联队对抗', type: '赛事', time: '11月28日 周五 18:30 - 20:00', place: '体育馆 1 号场', org: '篮球协会', joined: 52, quota: 80, tone: 'purple', desc: '院级友谊赛，现场提供饮用水与裁判，欢迎观赛助威，报名后凭签到码入场。' },
  { id: 2, title: '考研经验分享会：复试与导师选择', type: '讲座', time: '11月29日 周六 14:00 - 16:00', place: '教学楼 A201', org: '学业发展社', joined: 120, quota: 150, tone: 'green', desc: '邀请上岸学长学姐分享复试流程、导师联系与简历准备经验。' },
  { id: 3, title: '手作体验课：校园主题蜡牌 DIY', type: '团建', time: '12月01日 周一 19:00 - 20:30', place: '创客空间 302', org: '手作文创圈', joined: 18, quota: 30, tone: 'warm', desc: '使用校园植物干花制作香薰蜡牌，材料由社团提供。' },
  { id: 4, title: '校融媒体中心摄影记者团招新', type: '招募', time: '长期招募 · 截止 12月05日', place: '团委办公室', org: '校记者团', joined: 64, quota: 100, tone: 'gray', desc: '负责校园活动摄影与推文配图，提供相机使用培训。' }
]

export const messages = [
  { id: 1, from: '赵同学（卖家）', tone: 'blue', text: '你好，教材还在的，今晚七点东校门自提可以吗？', time: '10:24', unread: 2 },
  { id: 2, from: '篮球协会', tone: 'purple', text: '报名成功！比赛签到码已生成，请在活动开始前到场核销 🏀', time: '09:50', unread: 1 },
  { id: 3, from: '苏同学', tone: 'green', text: '照片拍得真好看！求个参数分享～', time: '昨天', unread: 0 },
  { id: 4, from: '校徽文创设计组', tone: 'warm', text: '你支持的明信片项目已更新样品实拍，快来看看吧 🎁', time: '昨天', unread: 0 },
  { id: 5, from: '系统通知', tone: 'gray', text: '你的实名认证已通过，全部功能已解锁。', time: '周二', unread: 0 }
]
