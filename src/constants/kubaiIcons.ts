import type { KubaiIconComponent } from 'kubai-icons-react';
import AlarmClock from 'kubai-icons-react/icons/alarm-clock';
import Archive from 'kubai-icons-react/icons/archive';
import Bell from 'kubai-icons-react/icons/bell';
import BookOpen from 'kubai-icons-react/icons/book-open';
import Bookmark from 'kubai-icons-react/icons/bookmark';
import Bot from 'kubai-icons-react/icons/bot';
import Brain from 'kubai-icons-react/icons/brain';
import Briefcase from 'kubai-icons-react/icons/briefcase';
import Calculator from 'kubai-icons-react/icons/calculator';
import Calendar from 'kubai-icons-react/icons/calendar';
import Camera from 'kubai-icons-react/icons/camera';
import Car from 'kubai-icons-react/icons/car';
import Cat from 'kubai-icons-react/icons/cat';
import ChartBar from 'kubai-icons-react/icons/chart-bar';
import Clipboard from 'kubai-icons-react/icons/clipboard';
import Clock from 'kubai-icons-react/icons/clock';
import Cloud from 'kubai-icons-react/icons/cloud';
import Code from 'kubai-icons-react/icons/code';
import Coffee from 'kubai-icons-react/icons/coffee';
import Compass from 'kubai-icons-react/icons/compass';
import Cpu from 'kubai-icons-react/icons/cpu';
import CreditCard from 'kubai-icons-react/icons/credit-card';
import Crown from 'kubai-icons-react/icons/crown';
import Database from 'kubai-icons-react/icons/database';
import Dog from 'kubai-icons-react/icons/dog';
import Download from 'kubai-icons-react/icons/download';
import FileText from 'kubai-icons-react/icons/file-text';
import Film from 'kubai-icons-react/icons/film';
import Flame from 'kubai-icons-react/icons/flame';
import Flask from 'kubai-icons-react/icons/flask';
import Flower from 'kubai-icons-react/icons/flower';
import Folder from 'kubai-icons-react/icons/folder';
import Gamepad from 'kubai-icons-react/icons/gamepad';
import Gift from 'kubai-icons-react/icons/gift';
import Globe from 'kubai-icons-react/icons/globe';
import GraduationCap from 'kubai-icons-react/icons/graduation-cap';
import Hammer from 'kubai-icons-react/icons/hammer';
import Headphones from 'kubai-icons-react/icons/headphones';
import Heart from 'kubai-icons-react/icons/heart';
import Home from 'kubai-icons-react/icons/home';
import Image from 'kubai-icons-react/icons/image';
import Inbox from 'kubai-icons-react/icons/inbox';
import Key from 'kubai-icons-react/icons/key';
import Layers from 'kubai-icons-react/icons/layers';
import Leaf from 'kubai-icons-react/icons/leaf';
import Lightbulb from 'kubai-icons-react/icons/lightbulb';
import Link from 'kubai-icons-react/icons/link';
import Lock from 'kubai-icons-react/icons/lock';
import Mail from 'kubai-icons-react/icons/mail';
import Map from 'kubai-icons-react/icons/map';
import MapPin from 'kubai-icons-react/icons/map-pin';
import MessageCircle from 'kubai-icons-react/icons/message-circle';
import Microscope from 'kubai-icons-react/icons/microscope';
import Moon from 'kubai-icons-react/icons/moon';
import Music from 'kubai-icons-react/icons/music';
import Newspaper from 'kubai-icons-react/icons/newspaper';
import Notebook from 'kubai-icons-react/icons/notebook';
import Package from 'kubai-icons-react/icons/package';
import Palette from 'kubai-icons-react/icons/palette';
import Paperclip from 'kubai-icons-react/icons/paperclip';
import PenTool from 'kubai-icons-react/icons/pen-tool';
import Plane from 'kubai-icons-react/icons/plane';
import Rocket from 'kubai-icons-react/icons/rocket';
import Scissors from 'kubai-icons-react/icons/scissors';
import Search from 'kubai-icons-react/icons/search';
import Send from 'kubai-icons-react/icons/send';
import Server from 'kubai-icons-react/icons/server';
import Settings from 'kubai-icons-react/icons/settings';
import Shield from 'kubai-icons-react/icons/shield';
import ShoppingBag from 'kubai-icons-react/icons/shopping-bag';
import ShoppingCart from 'kubai-icons-react/icons/shopping-cart';
import Sparkles from 'kubai-icons-react/icons/sparkles';
import Star from 'kubai-icons-react/icons/star';
import Sun from 'kubai-icons-react/icons/sun';
import Tag from 'kubai-icons-react/icons/tag';
import Target from 'kubai-icons-react/icons/target';
import Terminal from 'kubai-icons-react/icons/terminal';
import Tree from 'kubai-icons-react/icons/tree';
import TrendingUp from 'kubai-icons-react/icons/trending-up';
import Trophy from 'kubai-icons-react/icons/trophy';
import Umbrella from 'kubai-icons-react/icons/umbrella';
import Users from 'kubai-icons-react/icons/users';
import Video from 'kubai-icons-react/icons/video';
import Wallet from 'kubai-icons-react/icons/wallet';
import Wrench from 'kubai-icons-react/icons/wrench';
import Zap from 'kubai-icons-react/icons/zap';

export const KUBAI_ICON_PREFIX = 'kubai:';

export interface KubaiIconEntry {
  name: string;
  label: string;
  keywords: string;
  component: KubaiIconComponent;
}

const RAW_KUBAI_ICONS: [string, string, string, KubaiIconComponent][] = [
  ['Home', '主页', 'home house 主页 首页 家', Home],
  ['Briefcase', '工作', 'briefcase work job 工作 办公', Briefcase],
  ['Folder', '文件夹', 'folder directory 文件夹 分类', Folder],
  ['Code', '代码', 'code dev programming 代码 开发 编程', Code],
  ['Terminal', '终端', 'terminal cli shell 终端 命令行', Terminal],
  ['Cpu', '硬件 / AI', 'cpu chip hardware ai 芯片 硬件', Cpu],
  ['Sparkles', 'AI / 灵感', 'sparkles ai magic 灵感 魔法', Sparkles],
  ['Bot', '机器人', 'bot ai robot 机器人 智能', Bot],
  ['Brain', '思考', 'brain ai mind 大脑 思考 知识', Brain],
  ['Palette', '设计', 'palette design art 设计 调色板 美术', Palette],
  ['PenTool', '创作', 'pen design draw 钢笔 绘图 创作', PenTool],
  ['Layers', '图层', 'layers stack 图层 架构 堆叠', Layers],
  ['Compass', '探索', 'compass explore discover 指南针 探索 发现', Compass],
  ['Globe', '网页', 'globe web world internet 地球 网页 全球', Globe],
  ['Search', '搜索', 'search find lookup 搜索 查找', Search],
  ['Bookmark', '书签', 'bookmark save reading 书签 收藏 阅读', Bookmark],
  ['BookOpen', '阅读', 'book read docs 阅读 文档 书籍', BookOpen],
  ['Notebook', '笔记', 'notebook notes journal 笔记本 日记', Notebook],
  ['FileText', '文档', 'file document text 文档 文件', FileText],
  ['Newspaper', '资讯', 'news article feed 新闻 资讯 文章', Newspaper],
  ['Mail', '邮件', 'mail email inbox 邮件 邮箱', Mail],
  ['MessageCircle', '聊天', 'chat message social 聊天 消息 社区', MessageCircle],
  ['Send', '发送', 'send telegram paperplane 发送 纸飞机', Send],
  ['Users', '团队', 'users team people 团队 协作 用户', Users],
  ['Calendar', '日历', 'calendar schedule date 日历 日程', Calendar],
  ['Clock', '时钟', 'clock time 时钟 时间', Clock],
  ['AlarmClock', '闹钟', 'alarm reminder 闹钟 提醒', AlarmClock],
  ['Bell', '通知', 'bell notification alert 通知 铃铛', Bell],
  ['Star', '精选', 'star favorite 星星 精选 收藏', Star],
  ['Heart', '喜欢', 'heart love like 喜欢 爱心', Heart],
  ['Flame', '热门', 'flame fire hot 热门 火焰', Flame],
  ['Zap', '效率', 'zap lightning fast 闪电 效率 快捷', Zap],
  ['Rocket', '启动', 'rocket launch startup 火箭 启动 创业', Rocket],
  ['Target', '目标', 'target goal focus 目标 专注', Target],
  ['Trophy', '成就', 'trophy award win 奖杯 成就', Trophy],
  ['Crown', '王冠', 'crown vip pro 王冠 会员', Crown],
  ['Gift', '礼物', 'gift reward 礼物 福利', Gift],
  ['Coffee', '休闲', 'coffee break cafe 咖啡 休闲 日常', Coffee],
  ['Music', '音乐', 'music audio 音乐 歌曲', Music],
  ['Headphones', '播客', 'headphones podcast audio 耳机 播客', Headphones],
  ['Film', '影视', 'film movie cinema 电影 影视', Film],
  ['Video', '视频', 'video stream youtube 视频 直播', Video],
  ['Camera', '摄影', 'camera photo 相机 摄影', Camera],
  ['Image', '图片', 'image picture gallery 图片 壁纸 相册', Image],
  ['Gamepad', '游戏', 'game play steam 游戏 娱乐', Gamepad],
  ['ShoppingBag', '购物', 'shop bag store 购物 商店', ShoppingBag],
  ['ShoppingCart', '购物车', 'cart buy ecommerce 购物车 电商', ShoppingCart],
  ['CreditCard', '支付', 'card pay bank 银行卡 支付', CreditCard],
  ['Wallet', '钱包', 'wallet finance money 钱包 财务 理财', Wallet],
  ['Database', '数据库', 'database sql storage 数据库 存储', Database],
  ['Server', '服务器', 'server host ops 服务器 运维', Server],
  ['Cloud', '云服务', 'cloud saas drive 云服务 网盘', Cloud],
  ['Lock', '密码', 'lock security auth 锁 密码 安全', Lock],
  ['Key', '密钥', 'key token api 钥匙 密钥', Key],
  ['Shield', '安全', 'shield guard privacy 盾牌 安全 隐私', Shield],
  ['Wrench', '工具', 'wrench tool fix 扳手 工具 维修', Wrench],
  ['Settings', '设置', 'settings config gear 设置 配置', Settings],
  ['Hammer', '构建', 'hammer build craft 锤子 构建 工程', Hammer],
  ['Scissors', '剪辑', 'scissors cut edit 剪刀 剪辑 裁剪', Scissors],
  ['Map', '地图', 'map travel location 地图 出行', Map],
  ['MapPin', '坐标', 'pin location place 定位 地点', MapPin],
  ['Plane', '旅行', 'plane flight travel 飞机 旅行 机票', Plane],
  ['Car', '出行', 'car drive commute 汽车 出行', Car],
  ['Sun', '晴天', 'sun light day 太阳 白天 天气', Sun],
  ['Moon', '夜晚', 'moon dark night 月亮 夜间', Moon],
  ['Umbrella', '天气', 'umbrella rain weather 雨伞 天气', Umbrella],
  ['Leaf', '自然', 'leaf eco nature 树叶 自然 环保', Leaf],
  ['Tree', '森林', 'tree plant garden 树 植物', Tree],
  ['Flower', '生活', 'flower bloom life 花朵 生活', Flower],
  ['Cat', '猫咪', 'cat pet cute 猫 宠物 可爱', Cat],
  ['Dog', '小狗', 'dog pet cute 狗 宠物 可爱', Dog],
  ['ChartBar', '数据统计', 'chart analytics stats 图表 统计 数据', ChartBar],
  ['TrendingUp', '趋势', 'trend growth stock 趋势 增长 股票', TrendingUp],
  ['Package', '包裹', 'package npm box 包裹 依赖 组件', Package],
  ['Archive', '归档', 'archive storage 归档 存档', Archive],
  ['Inbox', '收件箱', 'inbox tray todo 收件箱 待办', Inbox],
  ['Download', '下载', 'download save 下载 资源', Download],
  ['Link', '链接', 'link url web 链接 网址', Link],
  ['Paperclip', '附件', 'paperclip attach 附件 回形针', Paperclip],
  ['Tag', '标签', 'tag label price 标签 分类', Tag],
  ['Lightbulb', '创意', 'idea tip bulb 灯泡 创意 点子', Lightbulb],
  ['GraduationCap', '学习', 'study learn course 学习 教程 课程', GraduationCap],
  ['Flask', '实验', 'lab experiment test 实验 测试', Flask],
  ['Microscope', '研究', 'research science 科研 显微镜 调研', Microscope],
  ['Calculator', '计算', 'calculator math 计算器 财务', Calculator],
  ['Clipboard', '清单', 'clipboard todo task 清单 任务', Clipboard],
];

export const KUBAI_ICON_LIST: KubaiIconEntry[] = RAW_KUBAI_ICONS.map(
  ([name, label, keywords, component]) => ({
    name,
    label,
    keywords: `${name.toLowerCase()} ${keywords.toLowerCase()}`,
    component,
  })
);

export const KUBAI_ICON_MAP: Record<string, KubaiIconComponent> =
  Object.fromEntries(KUBAI_ICON_LIST.map((item) => [item.name, item.component]));

export function parseKubaiIconName(raw?: string): string | null {
  if (!raw || !raw.startsWith(KUBAI_ICON_PREFIX)) return null;
  const name = raw.slice(KUBAI_ICON_PREFIX.length);
  return KUBAI_ICON_MAP[name] ? name : null;
}
