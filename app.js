/* ==========================================
   QUANTRADAR PRO - APP.JS
   ========================================== */

// ==========================================
// DATA LAYER
// ==========================================

const STRATEGIES = [
  {
    id: 0,
    icon: '🌊',
    name: '散户惯性型',
    color: '#6366f1',
    colorRGB: '99,102,241',
    tag: '最广泛',
    pct: '~40% 投资者',
    holdPeriod: '数天 ~ 数周',
    riskLevel: '中高',
    winRate: '45~52%',
    sharpRatio: '0.6~1.0',
    desc: '典型的"消息驱动+技术共振"模式。通过MACD金叉/死叉判断节奏，RSI识别超买超卖区，布林带捕捉价格突破。优点是易上手、信号频繁，缺点是缺乏风控模块，震荡市容易被反复打脸。',
    pillars: ['动量/震荡 主导', '趋势辅助', '情绪过滤'],
    weights: [25, 45, 15, 10, 5],
    indicators: [
      {
        name: 'MACD',
        category: '趋势类',
        catColor: '#6366f1',
        weight: 35,
        desc: '金叉做多/死叉做空，柱状线收缩代表动能衰减。入场最核心信号。'
      },
      {
        name: 'RSI (14)',
        category: '动量类',
        catColor: '#22d3ee',
        weight: 30,
        desc: 'RSI>70超买，RSI<30超卖。配合MACD可提升信号质量，避免单边误判。'
      },
      {
        name: '布林带 (20,2)',
        category: '波动类',
        catColor: '#10b981',
        weight: 25,
        desc: '价格触上轨且带宽扩张 → 做多信号；触下轨且收窄 → 关注反弹机会。'
      },
      {
        name: 'KDJ',
        category: '动量类',
        catColor: '#22d3ee',
        weight: 10,
        desc: 'J线>100极端超买，J线<0极端超卖。作为辅助过滤，防止追高。'
      }
    ]
  },
  {
    id: 1,
    icon: '⚡',
    name: '短线波段型',
    color: '#22d3ee',
    colorRGB: '34,211,238',
    tag: '高频实战',
    pct: '~25% 投资者',
    holdPeriod: '1 ~ 5天',
    riskLevel: '中',
    winRate: '52~60%',
    sharpRatio: '1.0~1.6',
    desc: '专注捕捉3~5天的价格弹性窗口。布林带识别挤压后的爆发空间，OBV验证量价配合，VWAP作为多空分水岭，KDJ抓精确入场时机。信号质量较高，适合有纪律的交易者。',
    pillars: ['震荡类 + 量能类', '布林挤压', 'VWAP分水岭'],
    weights: [20, 35, 20, 20, 5],
    indicators: [
      {
        name: 'KDJ',
        category: '动量类',
        catColor: '#22d3ee',
        weight: 30,
        desc: 'J线极端值（>90或<10）配合价格形态，捕捉短线精确入场点。'
      },
      {
        name: '布林带宽度 (BBW)',
        category: '波动类',
        catColor: '#10b981',
        weight: 25,
        desc: '宽度持续压缩（挤榨形态）后的方向突破，往往带来快速利润窗口。'
      },
      {
        name: 'OBV 能量潮',
        category: '量能类',
        catColor: '#f59e0b',
        weight: 25,
        desc: '验证突破真伪关键指标。价格新高但OBV未创新高 → 背离，警惕假突破。'
      },
      {
        name: 'VWAP',
        category: '量能类',
        catColor: '#f59e0b',
        weight: 20,
        desc: '机构成本均线。价格站上VWAP做多，跌破VWAP减仓或做空。当日有效。'
      }
    ]
  },
  {
    id: 2,
    icon: '🎯',
    name: '趋势跟踪型',
    color: '#10b981',
    colorRGB: '16,185,129',
    tag: '稳健主流',
    pct: '~20% 投资者',
    holdPeriod: '数周 ~ 数月',
    riskLevel: '中低',
    winRate: '40~48%',
    sharpRatio: '1.2~2.0',
    desc: '不预测顶底，只赚趋势主升段。ADX过滤震荡环境（>25才开仓），EMA确定方向，MACD确认节奏，ATR动态上移止损锁住利润。胜率不高但盈亏比极佳，是量化模型中最经典的框架。',
    pillars: ['趋势类 主导', 'ADX过滤', 'ATR动态止损'],
    weights: [45, 15, 30, 8, 2],
    indicators: [
      {
        name: 'EMA (20/60)',
        category: '趋势类',
        catColor: '#6366f1',
        weight: 35,
        desc: '双均线：EMA20穿越EMA60向上 → 主趋势看多。长周期均线定方向，短期均线定节奏。'
      },
      {
        name: 'ADX (14)',
        category: '趋势类',
        catColor: '#6366f1',
        weight: 30,
        desc: 'ADX>25确认趋势强度再开仓，避免震荡市反复被套。ADX<20时系统空仓。'
      },
      {
        name: 'ATR (14)',
        category: '波动类',
        catColor: '#10b981',
        weight: 25,
        desc: '动态止损核心。止损=当前最高价 - 2×ATR，随价格上涨自动上移，锁住浮盈。'
      },
      {
        name: 'MACD 柱状线',
        category: '趋势类',
        catColor: '#6366f1',
        weight: 10,
        desc: '柱状线由负转正 → 多头动能恢复。配合ADX过滤，减少假信号率。'
      }
    ]
  },
  {
    id: 3,
    icon: '🔄',
    name: '情绪逆转型',
    color: '#f59e0b',
    colorRGB: '245,158,11',
    tag: '反向思维',
    pct: '~10% 投资者',
    holdPeriod: '不定，低频',
    riskLevel: '中高',
    winRate: '38~50%',
    sharpRatio: '1.5~2.5',
    desc: '在极度恐慌或贪婪的极点精准出手。PCR极低时市场过于乐观 → 顶部警报；VIX飙升后回落 → 恐慌性底部。配合布林带下轨和日线RSI底背离作为入场确认。出手频率极低但单笔盈亏比极高。',
    pillars: ['情绪类 主导', '逆向操作', '低频高盈亏比'],
    weights: [10, 20, 25, 10, 35],
    indicators: [
      {
        name: 'PCR 看跌/看涨比',
        category: '情绪类',
        catColor: '#a855f7',
        weight: 35,
        desc: 'PCR<0.7 市场过于乐观（顶部信号）；PCR>1.3 市场极度悲观（底部信号）。反向指标。'
      },
      {
        name: 'VIX 恐慌指数',
        category: '情绪类',
        catColor: '#a855f7',
        weight: 30,
        desc: 'VIX>30恐慌区间，V形反转概率大增。VIX急速回落后配合其他信号是最佳买点。'
      },
      {
        name: 'RSI 底背离',
        category: '动量类',
        catColor: '#22d3ee',
        weight: 20,
        desc: '日线级别：价格新低但RSI不创新低 → 底背离。结合PCR底部信号，确认反转概率+30%。'
      },
      {
        name: '布林带下轨 + 收窄',
        category: '波动类',
        catColor: '#10b981',
        weight: 15,
        desc: '价格触及布林带下轨且宽度收窄 → 即将爆发。配合情绪极端信号出现，为高质量买点。'
      }
    ]
  },
  {
    id: 4,
    icon: '🤖',
    name: '专业量化型',
    color: '#a855f7',
    colorRGB: '168,85,247',
    tag: '机构级别',
    pct: '~5% 投资者',
    holdPeriod: '多时框，动态',
    riskLevel: '低（动态对冲）',
    winRate: '55~65%',
    sharpRatio: '1.8~3.0+',
    desc: '五大类指标均衡配置，不依赖单一信号，靠多因子叠加的统计优势。VWAP控执行成本，ATR动态调仓，MFI+HV做跨资产比较，情绪指标作择时过滤器。核心追求：最大化夏普比率，最小化回撤。',
    pillars: ['五维均衡', '动态仓位', '多因子叠加', '夏普优先'],
    weights: [22, 20, 22, 22, 14],
    indicators: [
      {
        name: 'VWAP + MFI',
        category: '量能类',
        catColor: '#f59e0b',
        weight: 30,
        desc: 'VWAP评估执行成本，MFI（带量RSI）同步验证资金流方向。机构级别进出场依据。'
      },
      {
        name: 'ATR 动态仓位',
        category: '波动类',
        catColor: '#10b981',
        weight: 25,
        desc: '仓位=账户风险/（N×ATR）。波动率高时系统自动减仓，低时加仓，实现风险预算管理。'
      },
      {
        name: 'HV 历史波动率',
        category: '波动类',
        catColor: '#10b981',
        weight: 20,
        desc: '跨资产、跨时框波动率比较。用于识别相对低波动窗口，优化开仓时机和保证金效率。'
      },
      {
        name: 'PCR + 融资余额',
        category: '情绪类',
        catColor: '#a855f7',
        weight: 25,
        desc: '融资余额/流通市值>4%时市场过热，作为全仓减仓信号。PCR配合VIX构成情绪择时过滤器。'
      }
    ]
  }
];

// ==========================================
// STOCK DATA
// ==========================================
const STOCKS = {
  0: { // 散户惯性型
    a: [
      {
        code: '688981.SH', name: '中芯国际', sector: '半导体 · 芯片制造',
        price: '136.20', currency: 'CNY', change: '+18.3%', positive: true,
        ytdReturn: '+18.3%', mktCap: '1072亿', pe: '52x', vol: '日均26亿',
        signals: ['MACD金叉', 'RSI共振', '量价配合'],
        signalColors: ['#6366f1', '#22d3ee', '#f59e0b'],
        reason: '国产替代主题持续发酵，MACD在周线级别形成多头排列，RSI维持在55~70强势区间，布林带持续扩张，是2025年A股动量信号最强的半导体标的之一。',
        spark: [112, 118, 115, 122, 119, 128, 130, 125, 132, 136]
      },
      {
        code: '300750.SZ', name: '宁德时代', sector: '新能源 · 动力电池',
        price: '268.50', currency: 'CNY', change: '+14.7%', positive: true,
        ytdReturn: '+14.7%', mktCap: '5870亿', pe: '22x', vol: '日均58亿',
        signals: ['MACD启动', '布林突破', 'RSI>60'],
        signalColors: ['#6366f1', '#10b981', '#22d3ee'],
        reason: '储能出口超预期，带动市场情绪共振。MACD柱状线持续放量为正，RSI在60~75区间震荡上行，典型散户惯性追涨结构，均线多头排列明显。',
        spark: [234, 240, 238, 245, 250, 255, 248, 260, 265, 269]
      },
      {
        code: '601318.SH', name: '中国平安', sector: '金融 · 保险',
        price: '54.80', currency: 'CNY', change: '+9.2%', positive: true,
        ytdReturn: '+9.2%', mktCap: '9920亿', pe: '10x', vol: '日均42亿',
        signals: ['MACD金叉', 'KDJ共振', '布林中轨上方'],
        signalColors: ['#6366f1', '#22d3ee', '#10b981'],
        reason: '险资入市政策红利+低估值修复逻辑，MACD在月线形成2年来首次金叉，KDJ日线J线多次从超卖区反弹验证支撑，教科书级别的惯性追涨结构。',
        spark: [50, 51, 50.5, 52, 53, 52.5, 54, 53.5, 54.5, 55]
      }
    ],
    h: [
      {
        code: '00700.HK', name: '腾讯控股', sector: '互联网 · 游戏/广告',
        price: 'HK$442.00', currency: 'HKD', change: '+22.5%', positive: true,
        ytdReturn: '+22.5%', mktCap: '4.2万亿港', pe: '21x', vol: '日均48亿港',
        signals: ['MACD强势金叉', 'RSI周线共振', '放量突破'],
        signalColors: ['#6366f1', '#22d3ee', '#f59e0b'],
        reason: 'AI+游戏双轮驱动，DeepSeek赋能业务落地利好。MACD周线强势金叉且持续走扩，RSI从35区域反弹至68，突破关键颈线时成交量放大3倍以上，动量信号极强。',
        spark: [360, 375, 370, 385, 392, 408, 415, 420, 435, 442]
      },
      {
        code: '09988.HK', name: '阿里巴巴', sector: '电商 · 云计算',
        price: 'HK$130.50', currency: 'HKD', change: '+31.8%', positive: true,
        ytdReturn: '+31.8%', mktCap: '2.5万亿港', pe: '16x', vol: '日均32亿港',
        signals: ['MACD多头', 'RSI突破50', 'KDJ金叉'],
        signalColors: ['#6366f1', '#22d3ee', '#22d3ee'],
        reason: '云业务超预期增长+回购护盘，形成典型动量共振。MACD在历史低估值区域形成底背离后金叉，惯性动量型策略捕捉反转加速段效果突出。',
        spark: [99, 102, 105, 110, 115, 118, 120, 125, 128, 130]
      },
      {
        code: '01211.HK', name: '比亚迪股份', sector: '新能源汽车',
        price: 'HK$352.00', currency: 'HKD', change: '+16.4%', positive: true,
        ytdReturn: '+16.4%', mktCap: '1.02万亿港', pe: '18x', vol: '日均22亿港',
        signals: ['MACD加速', 'RSI强势', '均线多头'],
        signalColors: ['#6366f1', '#22d3ee', '#6366f1'],
        reason: '出海战略超预期，销量月月创新高。均线系统呈多头排列（5日>20日>60日），MACD柱状线持续扩张，是惯性追涨策略2025年H股最稳定信号源。',
        spark: [302, 308, 315, 320, 325, 330, 338, 342, 348, 352]
      }
    ],
    us: [
      {
        code: 'NVDA', name: 'NVIDIA', sector: 'AI芯片 · GPU计算',
        price: '$137.60', currency: 'USD', change: '+35.2%', positive: true,
        ytdReturn: '+35.2%', mktCap: '$3.37T', pe: '48x', vol: '日均2.8亿股',
        signals: ['MACD强势', 'RSI多头区', '布林扩张'],
        signalColors: ['#6366f1', '#22d3ee', '#10b981'],
        reason: 'AI算力需求持续爆发，Blackwell系列量产超预期。MACD在历史高位仍维持多头，RSI长期在50~70强势区间震荡，布林带持续扩张，是全球动量信号最强标的。',
        spark: [102, 108, 112, 118, 122, 125, 128, 132, 135, 138]
      },
      {
        code: 'META', name: 'Meta Platforms', sector: '社交媒体 · AI广告',
        price: '$638.40', currency: 'USD', change: '+28.9%', positive: true,
        ytdReturn: '+28.9%', mktCap: '$1.62T', pe: '28x', vol: '日均1500万股',
        signals: ['MACD金叉', 'RSI>65', 'EMA多头'],
        signalColors: ['#6366f1', '#22d3ee', '#6366f1'],
        reason: 'AI驱动广告效率大幅提升，Llama系列赋能生态。MACD持续正值，RSI在65~78强势区域，均线系统完美多头排列，惯性动量策略的绝佳标的。',
        spark: [495, 510, 520, 532, 545, 558, 572, 595, 618, 638]
      },
      {
        code: 'TSLA', name: 'Tesla', sector: '电动车 · 自动驾驶',
        price: '$312.80', currency: 'USD', change: '-8.3%', positive: false,
        ytdReturn: '-8.3%', mktCap: '$1.00T', pe: '85x', vol: '日均9500万股',
        signals: ['MACD回调', 'RSI中性区', '高波动标的'],
        signalColors: ['#f43f5e', '#22d3ee', '#f59e0b'],
        reason: '尽管今年整体承压，但TSLA提供了最典型的"惯性反转"动量信号——每次RSI触及25~30超卖区配合MACD底背离，均带来20%+的短期反弹机会，是散户惯性型策略的经典教材。',
        spark: [340, 330, 318, 310, 295, 305, 308, 315, 310, 313]
      }
    ]
  },

  1: { // 短线波段型
    a: [
      {
        code: '600519.SH', name: '贵州茅台', sector: '白酒 · 消费',
        price: '1432.00', currency: 'CNY', change: '+7.8%', positive: true,
        ytdReturn: '+7.8%', mktCap: '1.8万亿', pe: '28x', vol: '日均36亿',
        signals: ['OBV领先', 'VWAP支撑', '布林收窄突破'],
        signalColors: ['#f59e0b', '#f59e0b', '#10b981'],
        reason: '茅台的价格结构高度规律，布林带收窄后的方向突破精准度极高。2025年多次出现OBV提前3日领先价格的信号，VWAP作为日内多空分水岭效果显著，是短线波段策略的A股标杆。',
        spark: [1328, 1340, 1335, 1355, 1370, 1365, 1390, 1410, 1425, 1432]
      },
      {
        code: '002594.SZ', name: '比亚迪A', sector: '新能源汽车',
        price: '342.50', currency: 'CNY', change: '+19.2%', positive: true,
        ytdReturn: '+19.2%', mktCap: '9900亿', pe: '28x', vol: '日均55亿',
        signals: ['KDJ精准入场', 'OBV量价共振', '布林带突破'],
        signalColors: ['#22d3ee', '#f59e0b', '#10b981'],
        reason: '月销量数据驱动的短线行情极具规律性。每月数据公布前KDJ从超卖区反弹，OBV同步放量，形成高确定性的短线波段信号，2025年至今出现4次有效波段，平均盈利7.5%。',
        spark: [287, 295, 290, 305, 312, 318, 325, 330, 338, 342]
      },
      {
        code: '601166.SH', name: '兴业银行', sector: '银行 · 金融',
        price: '28.40', currency: 'CNY', change: '+12.5%', positive: true,
        ytdReturn: '+12.5%', mktCap: '5370亿', pe: '6x', vol: '日均28亿',
        signals: ['VWAP机构买入', 'KDJ超卖反弹', 'OBV趋势'],
        signalColors: ['#f59e0b', '#22d3ee', '#f59e0b'],
        reason: '银行股的低PE和高股息形成强力支撑，VWAP长期在股价上方被击穿后必然反弹。KDJ在低位反复验证支撑，配合OBV稳步上升，提供了2025年最稳定的短线波段交易机会。',
        spark: [25.2, 25.8, 25.5, 26.2, 26.8, 27.0, 27.5, 27.8, 28.1, 28.4]
      }
    ],
    h: [
      {
        code: '03690.HK', name: '美团', sector: '本地生活 · 外卖',
        price: 'HK$210.80', currency: 'HKD', change: '+45.2%', positive: true,
        ytdReturn: '+45.2%', mktCap: '1.27万亿港', pe: '32x', vol: '日均28亿港',
        signals: ['KDJ精准底部', 'OBV领先启动', '布林挤压突破'],
        signalColors: ['#22d3ee', '#f59e0b', '#10b981'],
        reason: '无人机配送+国际化扩张带来估值重塑。布林带在145港元附近形成历史性挤压后向上爆发，OBV提前2周领先价格创新高，KDJ底部金叉提供精准入场，是2025年H股最典型的短线波段标的。',
        spark: [145, 152, 158, 165, 172, 180, 188, 196, 204, 211]
      },
      {
        code: '02318.HK', name: '中国平安H', sector: '金融 · 保险',
        price: 'HK$49.60', currency: 'HKD', change: '+18.3%', positive: true,
        ytdReturn: '+18.3%', mktCap: '9000亿港', pe: '9x', vol: '日均20亿港',
        signals: ['VWAP长期支撑', 'KDJ超卖反弹', 'OBV稳步上升'],
        signalColors: ['#f59e0b', '#22d3ee', '#f59e0b'],
        reason: '低估值+高股息形成高安全边际，VWAP成为机构反复关注的买入参考价位。2025年多次在VWAP附近形成KDJ超卖确认，每次带来8~15%的短线反弹行情。',
        spark: [41.9, 42.5, 42.0, 43.2, 44.0, 45.5, 46.8, 47.5, 48.8, 49.6]
      },
      {
        code: '02382.HK', name: '舜宇光学', sector: '光学 · 镜头/模组',
        price: 'HK$78.35', currency: 'HKD', change: '+22.8%', positive: true,
        ytdReturn: '+22.8%', mktCap: '840亿港', pe: '25x', vol: '日均8亿港',
        signals: ['布林带挤压启动', 'KDJ共振', 'OBV领先'],
        signalColors: ['#10b981', '#22d3ee', '#f59e0b'],
        reason: 'AI手机+AR硬件双驱动，镜头出货量持续创新高。股价多次出现布林带宽度压缩到历史低位后的方向性突破，配合KDJ金叉，形成教科书级的短线波段机会。',
        spark: [63.8, 65.2, 64.5, 67.0, 68.8, 70.5, 72.8, 74.5, 76.8, 78.4]
      }
    ],
    us: [
      {
        code: 'TSLA', name: 'Tesla', sector: '电动车 · 自动驾驶',
        price: '$312.80', currency: 'USD', change: '-8.3%', positive: false,
        ytdReturn: '-8.3%', mktCap: '$1.00T', pe: '85x', vol: '日均9500万股',
        signals: ['KDJ极端超卖', 'OBV底部背离', '布林下轨反弹'],
        signalColors: ['#22d3ee', '#f59e0b', '#10b981'],
        reason: '高波动特性为短线波段策略提供最丰富的操作空间。2025年TSLA多次在KDJ极端超卖(<5)+布林带下轨反弹信号下提供20%+的短线机会，OBV在底部的领先形态是最可靠的信号确认。',
        spark: [340, 325, 308, 295, 310, 320, 318, 305, 312, 313]
      },
      {
        code: 'AMD', name: 'Advanced Micro Devices', sector: 'CPU/GPU · 半导体',
        price: '$168.40', currency: 'USD', change: '+12.8%', positive: true,
        ytdReturn: '+12.8%', mktCap: '$273B', pe: '42x', vol: '日均5500万股',
        signals: ['VWAP强支撑', 'KDJ波段信号', 'OBV稳步攀升'],
        signalColors: ['#f59e0b', '#22d3ee', '#f59e0b'],
        reason: 'AI推理芯片市场份额持续提升，MI300X需求旺盛。日线VWAP提供明确的多空分水岭，每次KDJ回调至超卖区+价格靠近VWAP时，出现的短线反弹机会确定性较高。',
        spark: [149, 152, 148, 155, 158, 162, 160, 165, 167, 168]
      },
      {
        code: 'PLTR', name: 'Palantir Technologies', sector: 'AI软件 · 数据分析',
        price: '$128.60', currency: 'USD', change: '+68.5%', positive: true,
        ytdReturn: '+68.5%', mktCap: '$287B', pe: '210x', vol: '日均8000万股',
        signals: ['布林挤压爆发', 'KDJ精准入场', 'OBV资金流入'],
        signalColors: ['#10b981', '#22d3ee', '#f59e0b'],
        reason: '政府+商业AI合同爆发式增长，2025年股价大幅上涨。多次出现布林带历史性收窄后的爆发走势，OBV在价格启动前持续创新高，为短线波段策略提供了最高质量的信号结构。',
        spark: [76, 82, 88, 95, 102, 108, 112, 118, 124, 129]
      }
    ]
  },

  2: { // 趋势跟踪型
    a: [
      {
        code: '601012.SH', name: '隆基绿能', sector: '光伏 · 硅片/组件',
        price: '28.80', currency: 'CNY', change: '+28.5%', positive: true,
        ytdReturn: '+28.5%', mktCap: '2190亿', pe: '25x', vol: '日均48亿',
        signals: ['ADX>30', 'EMA多头排列', 'ATR止损激活'],
        signalColors: ['#10b981', '#6366f1', '#10b981'],
        reason: '光伏行业底部反转确认，隆基绿能ADX持续维持在30以上，双均线（EMA20/60）完美多头排列已超过3个月，ATR动态止损系统上移超过18%，趋势跟踪策略理论收益显著。',
        spark: [22.4, 23.0, 23.5, 24.2, 25.0, 25.8, 26.5, 27.2, 28.0, 28.8]
      },
      {
        code: '300015.SZ', name: '爱尔眼科', sector: '医疗 · 眼科连锁',
        price: '18.65', currency: 'CNY', change: '+32.2%', positive: true,
        ytdReturn: '+32.2%', mktCap: '735亿', pe: '38x', vol: '日均15亿',
        signals: ['ADX强势>28', 'EMA金叉持续', 'MACD多头扩张'],
        signalColors: ['#10b981', '#6366f1', '#6366f1'],
        reason: '人口老龄化+近视率上升提供强劲基本面支撑，技术面呈现完美趋势跟踪结构。ADX从15爬升至28+，EMA20持续在EMA60上方，MACD柱状线稳步走扩，ATR止损三个月未触发。',
        spark: [14.1, 14.5, 15.0, 15.5, 16.0, 16.5, 17.2, 17.8, 18.2, 18.7]
      },
      {
        code: '688111.SH', name: '金山云', sector: '云计算 · AI基础设施',
        price: '12.80', currency: 'CNY', change: '+145%', positive: true,
        ytdReturn: '+145%', mktCap: '468亿', pe: 'N/A', vol: '日均22亿',
        signals: ['ADX极强>40', 'EMA扩散加速', 'MACD正柱扩张'],
        signalColors: ['#10b981', '#6366f1', '#6366f1'],
        reason: '国产AI算力基础设施概念爆发，金山云从低位大幅拉升，ADX一度突破40，是A股2025年趋势最强的科技标的之一。EMA系统扩散速度极快，趋势跟踪策略全程持仓的理想范本。',
        spark: [5.2, 6.0, 6.8, 7.5, 8.2, 9.0, 10.2, 11.0, 12.0, 12.8]
      }
    ],
    h: [
      {
        code: '00241.HK', name: '阿里健康', sector: '医疗科技 · 互联网医疗',
        price: 'HK$5.38', currency: 'HKD', change: '+38.5%', positive: true,
        ytdReturn: '+38.5%', mktCap: '680亿港', pe: '45x', vol: '日均5亿港',
        signals: ['ADX>25确认', 'EMA双线多头', 'ATR动态锁利'],
        signalColors: ['#10b981', '#6366f1', '#10b981'],
        reason: 'AI诊断+互联网医疗政策松绑，趋势自低位缓慢走强。ADX于2025年1月突破25阈值后持续走高，EMA20/60双线扩散，ATR止损系统上移稳健，是H股趋势跟踪策略的优质标的。',
        spark: [3.88, 4.02, 4.18, 4.35, 4.52, 4.68, 4.85, 5.02, 5.22, 5.38]
      },
      {
        code: '01024.HK', name: '快手', sector: '短视频 · 直播电商',
        price: 'HK$58.60', currency: 'HKD', change: '+42.8%', positive: true,
        ytdReturn: '+42.8%', mktCap: '2500亿港', pe: '22x', vol: '日均18亿港',
        signals: ['ADX持续强势', 'MACD周线金叉', 'EMA扩散明显'],
        signalColors: ['#10b981', '#6366f1', '#6366f1'],
        reason: '短视频商业化+AI内容创作爆发，快手2025年盈利增速超预期。ADX突破25后维持在30+，周线MACD形成历史性金叉，EMA系统扩散角度超过30°，趋势跟踪策略的H股核心配置。',
        spark: [41.0, 42.8, 44.5, 46.2, 48.5, 50.2, 52.8, 54.5, 56.8, 58.6]
      },
      {
        code: '02015.HK', name: '理想汽车', sector: '新能源汽车 · 智能驾驶',
        price: 'HK$128.50', currency: 'HKD', change: '+52.3%', positive: true,
        ytdReturn: '+52.3%', mktCap: '2500亿港', pe: '38x', vol: '日均25亿港',
        signals: ['ADX>35极强', 'EMA加速扩散', 'MACD正向扩张'],
        signalColors: ['#10b981', '#6366f1', '#6366f1'],
        reason: '端到端自动驾驶+增程路线验证，理想2025年月销持续创新高。ADX一度达35以上，是H股新能源车中趋势信号最强的标的，EMA加速扩散形态完美，ATR止损三月内未触发。',
        spark: [84.2, 88.0, 92.5, 98.0, 104, 110, 116, 120, 125, 128]
      }
    ],
    us: [
      {
        code: 'MSFT', name: 'Microsoft', sector: 'AI云计算 · 生产力软件',
        price: '$468.20', currency: 'USD', change: '+18.5%', positive: true,
        ytdReturn: '+18.5%', mktCap: '$3.47T', pe: '35x', vol: '日均2000万股',
        signals: ['ADX稳健>25', 'EMA完美多头', 'ATR动态止损'],
        signalColors: ['#10b981', '#6366f1', '#10b981'],
        reason: 'Azure AI云增速重回30%+，Copilot全面商业化。ADX持续维持在25~30，EMA20/60完美多头排列已超过6个月，MACD正值稳定，ATR动态止损系统稳健上移，是全球趋势跟踪策略的标杆标的。',
        spark: [395, 402, 412, 422, 432, 442, 450, 458, 463, 468]
      },
      {
        code: 'GOOGL', name: 'Alphabet', sector: 'AI搜索 · 云计算',
        price: '$198.80', currency: 'USD', change: '+22.4%', positive: true,
        ytdReturn: '+22.4%', mktCap: '$2.42T', pe: '24x', vol: '日均2500万股',
        signals: ['ADX>28趋势强', 'EMA60支撑稳健', 'MACD扩张持续'],
        signalColors: ['#10b981', '#6366f1', '#6366f1'],
        reason: 'Gemini Ultra驱动搜索+广告收入双增长，AI基础设施投入开始体现。技术面ADX在28+，双均线多头排列稳定，MACD正柱缓慢走扩，非常适合"趋势跟踪+ATR追踪止损"的策略逻辑。',
        spark: [162, 168, 172, 176, 182, 186, 190, 194, 197, 199]
      },
      {
        code: 'AMZN', name: 'Amazon', sector: '电商 · AWS云',
        price: '$228.50', currency: 'USD', change: '+26.8%', positive: true,
        ytdReturn: '+26.8%', mktCap: '$2.42T', pe: '40x', vol: '日均3800万股',
        signals: ['ADX强势', 'EMA扩散明显', 'MACD持续正值'],
        signalColors: ['#10b981', '#6366f1', '#6366f1'],
        reason: 'AWS云增速回升至20%+，Anthropic Claude整合显著提升AI竞争力。ADX持续在25~35之间，EMA20/60扩散角度是标普成分股中最优之一，趋势跟踪策略表现突出。',
        spark: [180, 185, 190, 196, 202, 208, 214, 220, 225, 228]
      }
    ]
  },

  3: { // 情绪逆转型
    a: [
      {
        code: '600276.SH', name: '恒瑞医药', sector: '创新药 · 医药',
        price: '52.30', currency: 'CNY', change: '+38.5%', positive: true,
        ytdReturn: '+38.5%', mktCap: '3300亿', pe: '55x', vol: '日均35亿',
        signals: ['PCR历史高位', 'RSI底背离', '布林下轨反弹'],
        signalColors: ['#a855f7', '#22d3ee', '#10b981'],
        reason: '2024年底市场对医药板块情绪极度悲观，PCR升至2.8（历史极值），RSI日线在28出现底背离信号。2025年情绪修复叠加创新药出海超预期，逆转行情显著，是情绪逆转策略的A股经典案例。',
        spark: [37.8, 38.5, 37.2, 39.0, 40.5, 42.0, 44.5, 47.0, 50.0, 52.3]
      },
      {
        code: '000858.SZ', name: '五粮液', sector: '白酒 · 消费',
        price: '158.80', currency: 'CNY', change: '+22.8%', positive: true,
        ytdReturn: '+22.8%', mktCap: '6150亿', pe: '20x', vol: '日均40亿',
        signals: ['融资余额历史低位', 'RSI超卖', 'VIX类比情绪'],
        signalColors: ['#a855f7', '#22d3ee', '#a855f7'],
        reason: '2024年底白酒板块融资余额占流通市值比跌至0.8%（历史极低），市场极度悲观。RSI日线跌破25，出现标准底部信号。情绪逆转策略在此阶段建仓，2025年修复行情带来了显著超额收益。',
        spark: [129, 131, 128, 134, 138, 143, 148, 152, 156, 159]
      },
      {
        code: '601888.SH', name: '中国中免', sector: '旅游 · 免税零售',
        price: '78.50', currency: 'CNY', change: '+45.2%', positive: true,
        ytdReturn: '+45.2%', mktCap: '1600亿', pe: '28x', vol: '日均25亿',
        signals: ['PCR极端悲观', 'RSI底背离', '布林带收窄反弹'],
        signalColors: ['#a855f7', '#22d3ee', '#10b981'],
        reason: '市场对海南自贸港政策预期过度悲观，PCR升至历史极值区域。RSI在24出现明显底背离，布林带宽度收窄至历史最低5%分位。情绪逆转策略精准捕捉，2025年旅游复苏带来45%+收益。',
        spark: [54.0, 55.2, 53.8, 57.0, 60.5, 64.0, 68.5, 72.0, 76.0, 78.5]
      }
    ],
    h: [
      {
        code: '09999.HK', name: '网易', sector: '游戏 · 教育',
        price: 'HK$162.50', currency: 'HKD', change: '+28.5%', positive: true,
        ytdReturn: '+28.5%', mktCap: '2100亿港', pe: '14x', vol: '日均12亿港',
        signals: ['PCR高位反转', 'RSI底背离', '布林下轨企稳'],
        signalColors: ['#a855f7', '#22d3ee', '#10b981'],
        reason: '游戏版号不确定性令市场情绪极度悲观，PCR一度升至1.5+。2025年版号审批节奏正常化+AI游戏内容创新，情绪快速修复。RSI底背离信号出现在120港元附近，情绪逆转策略获益显著。',
        spark: [126, 128, 125, 130, 135, 140, 145, 152, 158, 162]
      },
      {
        code: '00175.HK', name: '吉利汽车', sector: '传统/新能源汽车',
        price: 'HK$18.32', currency: 'HKD', change: '+52.8%', positive: true,
        ytdReturn: '+52.8%', mktCap: '1640亿港', pe: '15x', vol: '日均18亿港',
        signals: ['融资余额极低', 'RSI底背离明显', '多空比极端'],
        signalColors: ['#a855f7', '#22d3ee', '#a855f7'],
        reason: '2024年市场对吉利极度悲观，做空比例一度超过流通股15%。RSI在19触及历史极端超卖，底背离信号清晰。2025年极氪/银河系列超预期+出海战略兑现，情绪完全逆转，涨幅超50%。',
        spark: [11.98, 12.2, 11.8, 12.8, 13.5, 14.2, 15.0, 16.0, 17.2, 18.3]
      },
      {
        code: '03968.HK', name: '招商银行H', sector: '银行 · 金融',
        price: 'HK$47.85', currency: 'HKD', change: '+22.5%', positive: true,
        ytdReturn: '+22.5%', mktCap: '1.2万亿港', pe: '8x', vol: '日均15亿港',
        signals: ['PCR情绪高位', 'RSI超卖反弹', 'VIX类恐慌指标'],
        signalColors: ['#a855f7', '#22d3ee', '#a855f7'],
        reason: '地产风险情绪蔓延导致优质银行股被过度抛售，招行H股跌至0.5x PB，情绪极端悲观。RSI在22出现底背离，配合PCR高位，情绪逆转策略在此建仓。2025年基本面印证修复，涨幅显著。',
        spark: [39.1, 39.8, 38.9, 40.5, 41.8, 43.2, 44.5, 45.8, 46.8, 47.9]
      }
    ],
    us: [
      {
        code: 'COIN', name: 'Coinbase Global', sector: '加密货币交易 · 金融科技',
        price: '$298.50', currency: 'USD', change: '+88.2%', positive: true,
        ytdReturn: '+88.2%', mktCap: '$76B', pe: '35x', vol: '日均1800万股',
        signals: ['PCR极端值', 'VIX驱动', 'RSI底背离'],
        signalColors: ['#a855f7', '#a855f7', '#22d3ee'],
        reason: '加密市场监管不确定性导致COIN在2024年底PCR升至2.1的历史极值，VIX类波动率极高。2025年友好监管政策+比特币ETF规模扩大带来情绪完全逆转，是情绪逆转策略在美股的最典型案例之一。',
        spark: [158, 162, 155, 170, 185, 200, 218, 238, 270, 298]
      },
      {
        code: 'BABA', name: 'Alibaba Group (ADR)', sector: '电商 · 云计算',
        price: '$130.20', currency: 'USD', change: '+55.8%', positive: true,
        ytdReturn: '+55.8%', mktCap: '$286B', pe: '16x', vol: '日均3500万股',
        signals: ['极端悲观情绪', 'RSI底背离', '融资余额极低'],
        signalColors: ['#a855f7', '#22d3ee', '#a855f7'],
        reason: '做空机构+地缘政治+监管多重悲观情绪叠加，RSI在2024年底跌至22，出现历史级别底背离。2025年AI战略落地+回购+互联网政策松绑，情绪急速修复，反弹超55%，情绪逆转策略完胜。',
        spark: [83.6, 85.0, 82.5, 88.0, 92.5, 98.0, 105, 112, 122, 130]
      },
      {
        code: 'INTC', name: 'Intel Corporation', sector: 'CPU · 半导体制造',
        price: '$25.80', currency: 'USD', change: '+28.5%', positive: true,
        ytdReturn: '+28.5%', mktCap: '$112B', pe: '28x', vol: '日均6500万股',
        signals: ['PCR历史高位', 'RSI超卖反弹', 'VIX飙升后回落'],
        signalColors: ['#a855f7', '#22d3ee', '#a855f7'],
        reason: '英特尔2024年亏损+市场份额丢失导致极度悲观，PCR一度达2.5，RSI跌至18（历史极端超卖）。2025年新CEO战略调整+美国芯片法案利好，加之市场恐慌情绪释放后的均值回归，情绪逆转策略获益。',
        spark: [20.1, 20.5, 19.8, 21.0, 22.0, 22.5, 23.2, 24.0, 25.0, 25.8]
      }
    ]
  },

  4: { // 专业量化型
    a: [
      {
        code: '600036.SH', name: '招商银行', sector: '银行 · 零售金融',
        price: '42.50', currency: 'CNY', change: '+18.5%', positive: true,
        ytdReturn: '+18.5%', mktCap: '1.07万亿', pe: '8x', vol: '日均52亿',
        signals: ['多因子均衡', 'HV低波动', 'VWAP持续支撑', 'MFI稳定'],
        signalColors: ['#a855f7', '#10b981', '#f59e0b', '#f59e0b'],
        reason: '招行具备A股最高质量的多因子量化信号。ROE连续10年>15%（质量因子强），流动性高（成交量因子稳），低Beta（波动率因子优），VWAP长期提供稳定支撑。专业量化模型中的核心底仓配置。',
        spark: [35.8, 36.5, 36.2, 37.5, 38.5, 39.2, 40.0, 40.8, 41.8, 42.5]
      },
      {
        code: '601628.SH', name: '中国人寿', sector: '金融 · 寿险',
        price: '38.60', currency: 'CNY', change: '+24.8%', positive: true,
        ytdReturn: '+24.8%', mktCap: '1.09万亿', pe: '15x', vol: '日均38亿',
        signals: ['VWAP机构基准', 'ATR低波动优化', 'MFI稳健上升', 'HV多维'],
        signalColors: ['#f59e0b', '#10b981', '#f59e0b', '#10b981'],
        reason: '险资投资端改革带来资产质量提升，量化多因子模型中保险股的波动率因子（ATR/HV）排名靠前。VWAP长期提供机构买入参考，MFI持续在50以上，是专业量化模型的优质标配。',
        spark: [30.9, 31.8, 31.5, 32.8, 33.8, 34.8, 35.8, 36.8, 37.8, 38.6]
      },
      {
        code: '000333.SZ', name: '美的集团', sector: '家电 · 工业自动化',
        price: '68.50', currency: 'CNY', change: '+22.5%', positive: true,
        ytdReturn: '+22.5%', mktCap: '4800亿', pe: '18x', vol: '日均45亿',
        signals: ['五维均衡得分', 'ATR动态配置', 'MFI资金持续', 'PCR过滤'],
        signalColors: ['#a855f7', '#10b981', '#f59e0b', '#a855f7'],
        reason: '制造业+AI/机器人融合带来第二增长曲线，量化多因子体系中美的集团同时在价值、质量、动量、低波动四个因子上排名前20%，是A股A500指数中多因子得分最均衡的成分股之一。',
        spark: [55.9, 57.2, 56.8, 58.5, 60.2, 62.0, 63.8, 65.5, 67.2, 68.5]
      }
    ],
    h: [
      {
        code: '00941.HK', name: '中国移动', sector: '电信 · 数字基础设施',
        price: 'HK$82.30', currency: 'HKD', change: '+15.8%', positive: true,
        ytdReturn: '+15.8%', mktCap: '1.88万亿港', pe: '12x', vol: '日均15亿港',
        signals: ['HV极低', 'VWAP稳定', 'MFI稳健', 'PCR情绪低'],
        signalColors: ['#10b981', '#f59e0b', '#f59e0b', '#a855f7'],
        reason: '中国移动是专业量化模型中低波动因子的顶尖标的——HV（历史波动率）长期维持在10~15%，远低于H股平均。VWAP稳定，MFI长期保持在50~65，高股息（>5%）为量化对冲策略提供稳健的多头底仓。',
        spark: [71.1, 72.0, 71.8, 73.0, 74.2, 75.5, 77.0, 78.5, 80.5, 82.3]
      },
      {
        code: '02388.HK', name: '中银香港', sector: '银行 · 香港金融',
        price: 'HK$28.55', currency: 'HKD', change: '+18.2%', positive: true,
        ytdReturn: '+18.2%', mktCap: '2900亿港', pe: '11x', vol: '日均8亿港',
        signals: ['低HV', 'VWAP机构参考', 'MFI均衡', '融资余额稳定'],
        signalColors: ['#10b981', '#f59e0b', '#f59e0b', '#a855f7'],
        reason: '港股低Beta股票中的量化模型优质标的。历史波动率（HV）在8~12%区间，是港股最低水平之一。高股息（约5.8%）+低估值为量化策略提供安全边际，MFI维持稳健，适合对冲组合的多头腿。',
        spark: [24.15, 24.5, 24.2, 25.0, 25.8, 26.2, 27.0, 27.5, 28.0, 28.6]
      },
      {
        code: '00388.HK', name: '香港交易所', sector: '金融基础设施',
        price: 'HK$332.00', currency: 'HKD', change: '+28.5%', positive: true,
        ytdReturn: '+28.5%', mktCap: '4200亿港', pe: '32x', vol: '日均18亿港',
        signals: ['VWAP机构锚点', 'ATR动态管理', 'MFI资金流', 'HV稳定'],
        signalColors: ['#f59e0b', '#10b981', '#f59e0b', '#10b981'],
        reason: '港股流动性改善+A股互联互通扩容，交易所作为基础设施受益显著。五维量化信号均衡：趋势稳健（ADX~22）、动量中性、波动可控（ATR低）、量能稳定（VWAP有效），情绪中性。',
        spark: [258, 265, 270, 278, 285, 295, 305, 315, 325, 332]
      }
    ],
    us: [
      {
        code: 'SPY', name: 'SPDR S&P 500 ETF', sector: '指数ETF · 多因子基准',
        price: '$578.20', currency: 'USD', change: '+14.8%', positive: true,
        ytdReturn: '+14.8%', mktCap: '$626B', pe: '22x', vol: '日均5500万股',
        signals: ['多因子均衡', 'VWAP基准', 'ATR系统化', 'HV可控'],
        signalColors: ['#a855f7', '#f59e0b', '#10b981', '#10b981'],
        reason: '专业量化对冲策略的美股核心配置。SPY提供最完整的五维量化信号基准：VWAP为全市场执行成本参考，ATR代表整体市场风险，多因子模型在其上叠加个股alpha，是量化组合不可缺的基础。',
        spark: [503, 510, 518, 525, 535, 545, 552, 560, 570, 578]
      },
      {
        code: 'AAPL', name: 'Apple Inc.', sector: 'AI硬件 · 消费电子',
        price: '$213.40', currency: 'USD', change: '+10.2%', positive: true,
        ytdReturn: '+10.2%', mktCap: '$3.22T', pe: '32x', vol: '日均6500万股',
        signals: ['HV超低', 'VWAP稳健', 'MFI持续', 'PCR中性'],
        signalColors: ['#10b981', '#f59e0b', '#f59e0b', '#a855f7'],
        reason: 'Apple Intelligence全面铺开+iPhone 17超周期预期。量化模型中苹果的历史波动率（HV）长期维持在15~20%的低水平，VWAP偏差小，MFI持续>50，五维均衡得分高，是量化对冲策略多头腿的标配。',
        spark: [194, 196, 193, 198, 202, 206, 208, 210, 212, 213]
      },
      {
        code: 'BRK.B', name: 'Berkshire Hathaway B', sector: '多元控股 · 价值投资',
        price: '$468.80', currency: 'USD', change: '+12.5%', positive: true,
        ytdReturn: '+12.5%', mktCap: '$1.02T', pe: '24x', vol: '日均400万股',
        signals: ['极低HV', 'VWAP稳定基准', 'MFI稳健', '情绪免疫'],
        signalColors: ['#10b981', '#f59e0b', '#f59e0b', '#a855f7'],
        reason: '巴菲特的多元控股公司在专业量化模型中是"低波动+高质量"因子的代表。HV常年在8~12%（标普最低组），情绪指标几乎免疫市场恐慌，为量化对冲策略提供最稳健的防御性多头，夏普贡献极为稳定。',
        spark: [416, 422, 425, 432, 438, 445, 450, 458, 463, 469]
      }
    ]
  }
};

// ==========================================
// STATE
// ==========================================
let currentStrategy = 0;
let currentMarket = 'a';
let radarChart = null;
let sparkCharts = [];

// ==========================================
// UTILITIES
// ==========================================
const $ = id => document.getElementById(id);
const COLORS = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b', '#a855f7'];
const COLOR_NAMES = ['trend', 'momentum', 'volatility', 'volume', 'sentiment'];

function hexToRGBA(hex, alpha) {
  let r = 0, g = 0, b = 0;
  if (hex.startsWith('#')) {
    r = parseInt(hex.slice(1,3), 16);
    g = parseInt(hex.slice(3,5), 16);
    b = parseInt(hex.slice(5,7), 16);
  }
  return `rgba(${r},${g},${b},${alpha})`;
}

function createParticles() {
  const container = $('particles');
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 1;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      background: ${color};
      animation-duration: ${Math.random() * 20 + 10}s;
      animation-delay: ${Math.random() * 10}s;
      box-shadow: 0 0 ${size*2}px ${color};
    `;
    container.appendChild(p);
  }
}

// ==========================================
// RENDER FUNCTIONS
// ==========================================
function renderStrategyDetail(idx) {
  const s = STRATEGIES[idx];
  const el = $('strategyDetail');

  el.style.borderColor = hexToRGBA(s.color, 0.3);

  el.innerHTML = `
    <div class="detail-header">
      <div class="detail-icon">${s.icon}</div>
      <div class="detail-title">
        <h3>${s.name}</h3>
        <span class="tag" style="background:${hexToRGBA(s.color,0.15)};color:${s.color};border:1px solid ${hexToRGBA(s.color,0.3)}">${s.tag} · ${s.pct}</span>
      </div>
    </div>
    <div class="detail-desc" style="color:${s.color};border-left-color:${s.color}">
      <span style="color:var(--text-secondary)">${s.desc}</span>
    </div>
    <div class="feature-grid">
      <div class="feature-item">
        <div class="feature-label">持仓周期</div>
        <div class="feature-value">${s.holdPeriod}</div>
      </div>
      <div class="feature-item">
        <div class="feature-label">风险等级</div>
        <div class="feature-value">${s.riskLevel}</div>
      </div>
      <div class="feature-item">
        <div class="feature-label">历史胜率</div>
        <div class="feature-value" style="color:${s.color}">${s.winRate}</div>
      </div>
      <div class="feature-item">
        <div class="feature-label">夏普比率</div>
        <div class="feature-value" style="color:${s.color}">${s.sharpRatio}</div>
      </div>
    </div>
    <div class="strategy-pillars">
      ${s.pillars.map(p => `<span class="pillar" style="background:${hexToRGBA(s.color,0.1)};color:${s.color};border-color:${hexToRGBA(s.color,0.3)}">${p}</span>`).join('')}
    </div>
  `;

  // Animate
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = 'fadeInUp 0.4s ease forwards';
}

// Tooltip content for each indicator (keyed by stratIdx-indIdx)
const TOOLTIPS = {
  '0-0': { name:'MACD', body:'MACD（指数平滑异同移动平均线）由快线(EMA12)减慢线(EMA26)得到差值线DIF，再对DIF求9日EMA得信号线DEA。二者差值形成柱状图。<br><br>📌 <b>核心用法：</b><br>• DIF上穿DEA → 金叉，看多入场<br>• DIF下穿DEA → 死叉，看空/离场<br>• 柱状线由负转正 → 趋势转折前兆<br>• 价格新高但MACD不创新高 → 顶背离，警惕见顶<br>• 价格新低但MACD不创新低 → 底背离，关注反转' },
  '0-1': { name:'RSI (14)', body:'RSI（相对强弱指数）衡量一段时间内上涨幅度与总波动之比，范围0~100。<br>计算公式：RSI = 100 - 100/(1+RS)，RS = 平均上涨/平均下跌。<br><br>📌 <b>核心用法：</b><br>• RSI > 70：超买区，注意见顶风险<br>• RSI < 30：超卖区，关注反弹机会<br>• RSI 50线：多空分水岭，站上看多<br>• 底背离（价格新低，RSI不创新低）→ 强烈反转信号<br>• 顶背离（价格新高，RSI不创新高）→ 顶部警告<br><br>⚠️ 单边趋势市中RSI可长期维持高/低位，不可机械操作。' },
  '0-2': { name:'布林带 (20,2)', body:'布林带由中轨（20日均线）± 2倍标准差构成上下轨，反映价格波动区间。<br><br>📌 <b>核心用法：</b><br>• 价格触及上轨 + 带宽扩张：突破做多（顺势）<br>• 价格触及下轨 + 带宽扩张：跌破做空（顺势）<br>• 带宽极度收窄（挤榨形态）：预示即将出现方向性大行情<br>• 价格沿上轨运行：强势上涨趋势<br>• 价格触上轨后回落至中轨：震荡市中的止盈点<br><br>⚠️ 带宽本身是波动率指标，不是方向指标。' },
  '0-3': { name:'KDJ', body:'KDJ（随机指标）由K、D、J三条线组成。K和D经过平滑处理，J线 = 3K-2D，弹性最强。<br><br>📌 <b>核心用法：</b><br>• K线上穿D线 → 金叉，短线看多<br>• K线下穿D线 → 死叉，短线看空<br>• J > 100：极端超买，注意回调风险<br>• J < 0：极端超卖，关注反弹<br>• 在低位（J<20）出现金叉比高位更可靠<br><br>⚠️ KDJ比RSI反应更灵敏，适合短线，长周期中噪音较多。' },
  '1-0': { name:'KDJ', body:'KDJ在短线波段策略中用于精确定位超买超卖极值入场点。<br><br>📌 <b>短线波段用法：</b><br>• J线从底部（<10）快速拉升并K上穿D → 短线入场信号<br>• J线从顶部（>90）快速下落并K下穿D → 短线离场信号<br>• 在日线图中，J<5 + 价格布林下轨附近 = 高概率底部<br>• 配合成交量放大确认，避免低量假反弹<br><br>⚠️ 短线波段中，KDJ通常选择30分钟或日线时框。' },
  '1-1': { name:'布林带宽度(BBW)', body:'BBW（Bollinger Band Width）= (上轨 - 下轨) / 中轨，量化当前波动率水平。<br><br>📌 <b>核心用法：</b><br>• BBW处于近期低点（历史20%分位以下）→ 挤榨形态，等待方向<br>• 挤榨后价格向上突破上轨 + 成交量放大 → 做多<br>• 挤榨后价格向下跌破下轨 + 成交量放大 → 做空<br>• BBW持续走高代表趋势加速<br><br>⚠️ BBW本身不给方向，需配合价格突破确认。是"挤榨突破"策略的核心指标。' },
  '1-2': { name:'OBV 能量潮', body:'OBV（On-Balance Volume）累加上涨日成交量，减去下跌日成交量，形成累计能量曲线。<br><br>📌 <b>核心用法：</b><br>• OBV与价格同步创新高 → 量价配合，突破真实有效<br>• 价格创新高但OBV不创新高 → 量价背离，警惕假突破<br>• OBV提前于价格创新高 → 资金先行布局，价格跟涨概率高<br>• OBV长期上升趋势中的回调 = 买入机会<br><br>⚠️ OBV是领先指标，常比价格提前2~5日发出信号，是短线波段中最有价值的量能确认工具。' },
  '1-3': { name:'VWAP', body:'VWAP（成交量加权均价）= Σ(价格×成交量) / Σ成交量，代表当日市场的"公允成本"。<br><br>📌 <b>核心用法：</b><br>• 价格在VWAP上方运行 → 多头主导，做多偏强<br>• 价格跌破VWAP → 空头占优，减仓或反向<br>• 价格回踩VWAP不破并反弹 → 强势趋势确认<br>• 机构常以VWAP作为衡量执行质量的基准<br><br>⚠️ VWAP在日内效果最好（当日重置），不适合跨日分析。是日内多空分水岭。' },
  '2-0': { name:'EMA (20/60)', body:'EMA（指数移动平均线）对近期价格赋予更高权重，比SMA反应更快。双EMA系统用20日和60日均线共同判断趋势。<br><br>📌 <b>趋势跟踪用法：</b><br>• EMA20 > EMA60 且价格 > EMA20 → 强势多头，开仓跟趋势<br>• EMA20 < EMA60 → 空头趋势，停止做多<br>• 两均线间距扩大 → 趋势加速<br>• 两均线间距收窄 → 趋势减弱，注意止损<br><br>⚠️ EMA(20/60)适合中长线。日线图效果最佳，15分钟以下时框不建议用趋势跟踪策略。' },
  '2-1': { name:'ADX (14)', body:'ADX（平均趋向指数）衡量趋势的强度（不判断方向），范围0~100。<br><br>📌 <b>核心用法：</b><br>• ADX < 20：无趋势/震荡市，趋势策略暂停<br>• ADX 20~25：趋势初步形成，可轻仓试探<br>• ADX > 25：趋势确认，全力跟随<br>• ADX > 40：趋势极强，注意潜在回调<br>• +DI在-DI上方 且 ADX>25 → 强势多头趋势<br><br>⚠️ ADX是趋势跟踪策略的"开关"——帮你过滤70%的震荡市假信号，是趋势系统中最重要的过滤器。' },
  '2-2': { name:'ATR (14)', body:'ATR（平均真实波幅）= 14日内True Range均值，True Range = max(最高-最低, |最高-前收|, |最低-前收|)。<br><br>📌 <b>核心用法：</b><br>• 动态止损：止损价 = 最高价 - N×ATR（N通常取2~3）<br>• 仓位管理：仓位 = 账户风险金额 / (N×ATR)<br>• ATR升高：市场波动加剧，应减仓降低风险<br>• ATR降低：市场波动收窄，可适当加仓<br><br>⚠️ ATR是量化风控核心。"ATR动态止损"使每笔交易的风险金额始终相同，是专业量化系统的核心逻辑。' },
  '2-3': { name:'MACD 柱状线', body:'MACD柱状图（Histogram）= DIF - DEA，代表快慢线之间的动能差距。<br><br>📌 <b>趋势跟踪用法：</b><br>• 柱状线从负值转正 → 多头动能恢复，配合ADX>25为加仓信号<br>• 柱状线持续扩大（正方向）→ 趋势加速，持仓不动<br>• 柱状线从正值开始收缩 → 趋势动能减弱，收紧止损<br>• 柱状线归零 → 考虑减仓或观察<br><br>⚠️ 在趋势跟踪中，MACD柱状线主要用于"确认"而非"触发"——ADX+EMA触发，MACD确认动能。' },
  '3-0': { name:'PCR 看跌/看涨比', body:'PCR（Put/Call Ratio）= 期权市场看跌期权成交量 / 看涨期权成交量，衡量市场情绪最直接的工具。<br><br>📌 <b>核心用法（反向指标）：</b><br>• PCR < 0.7：市场过度乐观，看涨情绪拥挤 → 警惕顶部，考虑减仓<br>• PCR > 1.3：市场极度悲观，恐慌盘大量买入保护 → 关注底部反转<br>• PCR创历史极值后快速回归 → 情绪修复行情启动<br><br>⚠️ 是经典"别人贪婪我恐惧"指标。极端值出现后通常不会立刻反转，需配合价格底背离或VIX信号共同确认。' },
  '3-1': { name:'VIX 恐慌指数', body:'VIX（CBOE波动率指数）衡量标普500期权隐含波动率，代表市场对未来30天波动的预期，又称"恐慌指数"。<br><br>📌 <b>核心用法：</b><br>• VIX < 15：市场平静，自满情绪高，警惕黑天鹅<br>• VIX 20~30：中度不确定性，正常波动区间<br>• VIX > 30：市场恐慌，历史上多为中期底部区域<br>• VIX > 40：极度恐慌，往往是最佳逆向买入时机<br>• VIX急速飙升后迅速回落 → V形反转信号<br><br>⚠️ A股可用上证波动率指数（iVIX）类比参考。' },
  '3-2': { name:'RSI 底背离', body:'RSI背离是技术分析中最有力的反转信号之一。<br><br>📌 <b>底背离（情绪逆转核心信号）：</b><br>• 价格创出新低，但RSI对应的低点高于前次低点<br>• 说明下跌动能在衰减，抛压正在减轻<br>• 在恐慌情绪极点（PCR高位/VIX高位）出现底背离 → 极高概率反转<br><br>📌 <b>顶背离：</b><br>• 价格创新高，RSI对应高点低于前次高点 → 上涨动能衰竭<br><br>⚠️ 背离信号不代表立刻反转，可能需要数周才能兑现。需配合情绪极端指标共同使用。' },
  '3-3': { name:'布林带下轨+收窄', body:'布林带下轨触碰 + 带宽收窄是"挤压后爆发"模式，在情绪逆转策略中用于精确定位底部买入时机。<br><br>📌 <b>情绪逆转用法：</b><br>• 价格持续在布林带下轨附近震荡 + 带宽持续收窄 → 市场陷入极度悲观但抛盘减少（情绪衰竭）<br>• 配合RSI底背离出现 → 两重底部信号叠加<br>• 配合VIX高位 / PCR高位 → 三重底部信号，极高质量买点<br>• 随后价格向上突破中轨（20日均线）→ 入场确认信号<br><br>⚠️ 出现频率极低（每年约2~4次），但历史胜率超过70%。' },
  '4-0': { name:'VWAP + MFI', body:'VWAP（成交量加权均价）+ MFI（资金流量指数）构成量化对冲策略的执行核心。<br><br>📌 <b>VWAP：</b>评估执行成本，衡量当日多空主导权<br>• 价格持续在VWAP上方 → 机构在买入<br>• 价格跌破VWAP且成交量放大 → 机构出货信号<br><br>📌 <b>MFI（Money Flow Index）：</b>带成交量的RSI，范围0~100<br>• MFI > 80：资金大量涌入，注意超买<br>• MFI < 20：资金大量流出，注意超卖<br>• MFI底背离 → 底部反转信号（比RSI底背离更可靠，因含量能信息）<br><br>⚠️ 两者结合使用：VWAP给方向，MFI验证资金真实意图。' },
  '4-1': { name:'ATR 动态仓位', body:'ATR（平均真实波幅）在专业量化系统中是仓位管理的核心工具，实现"等风险"配置原则。<br><br>📌 <b>动态仓位公式：</b><br>仓位股数 = (账户总值 × 单笔风险比例) ÷ (N × ATR)<br>例：账户100万，风险1%，N=2，ATR=5元<br>→ 仓位 = 10000 ÷ 10 = 1000股<br><br>📌 <b>核心逻辑：</b><br>• ATR高（波动大）→ 自动减仓，降低风险暴露<br>• ATR低（波动小）→ 可加仓，提升资金效率<br>• 每笔交易的最大亏损金额始终相同<br><br>⚠️ 这是专业量化系统区别于普通散户的核心特征——不是凭感觉买多少，而是用数学计算买多少。' },
  '4-2': { name:'HV 历史波动率', body:'HV（Historical Volatility）= 过去N日对数收益率的年化标准差，反映实际发生的价格波动程度。<br><br>📌 <b>核心用法：</b><br>• HV与IV（隐含波动率）比较：HV远低于IV → 期权被高估，可考虑卖出期权<br>• 跨资产比较：选择同类标的中HV最低的品种作为低风险底仓<br>• 跨时框比较：短周期HV < 长周期HV → 当前处于相对低波动窗口，可适当加仓<br>• HV突然飙升 → 市场出现异常波动，触发风控减仓<br><br>⚠️ HV是"事后"指标，而IV是"预期"指标。两者的差值（波动率溢价）是期权策略的核心alpha来源。' },
  '4-3': { name:'PCR + 融资余额', body:'PCR和融资余额是量化对冲策略的情绪过滤器，用于规避极端市场环境的系统性风险。<br><br>📌 <b>PCR在量化对冲中的应用：</b><br>• 当PCR处于极端区域时，降低多头仓位，提高对冲比例<br>• PCR极低（<0.7）→ 市场过热，增加空头对冲<br><br>📌 <b>融资余额占比：</b><br>• 融资余额/流通市值 > 4%：市场整体杠杆过高，全局性回调风险大增，降仓位<br>• 融资余额急速下降 → 杠杆资金被迫平仓，底部信号<br>• 融资余额缓慢上升 + 指数同步上涨 → 健康多头结构<br><br>⚠️ 这类指标不用于单票择时，而是用于控制整个组合的市场暴露度。' },
};

function renderIndicators(idx) {
  const s = STRATEGIES[idx];
  const el = $('indicatorsPanel');
  el.style.borderColor = hexToRGBA(s.color, 0.3);

  el.innerHTML = `
    <div class="ind-panel-header">
      <div class="ind-panel-title">核心指标 · 权重分布</div>
      <button class="reset-weights-btn" id="resetWeightsBtn" style="color:${s.color};border-color:${hexToRGBA(s.color,0.3)}" title="恢复默认权重">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
          <path d="M3 3v5h5"/>
        </svg>
        重置
      </button>
    </div>
    <div class="weight-sum-bar" id="weightSumBar">
      <span id="weightSumLabel">总权重：100%</span>
      <span class="weight-sum-hint">拖动滑块自定义权重，雷达图实时联动</span>
    </div>
    ${s.indicators.map((ind, i) => `
      <div class="indicator-item" style="animation: fadeInUp ${0.3 + i*0.1}s ease forwards; opacity:0">
        <div class="ind-row">
          <div class="ind-name">
            <span>${ind.name}</span>
            <span class="ind-category" style="background:${hexToRGBA(ind.catColor,0.12)};color:${ind.catColor}">${ind.category}</span>
            <span class="ind-tooltip-wrap">
              <span class="ind-tooltip-icon" style="color:${s.color};border-color:${hexToRGBA(s.color,0.4)};background:${hexToRGBA(s.color,0.1)}">?</span>
              <div class="tooltip-bubble" id="tip-${idx}-${i}">
                <div class="tip-header">
                  <span class="tip-name">${(TOOLTIPS[idx+'-'+i]||{}).name || ind.name}</span>
                  <span class="tip-cat" style="color:${ind.catColor}">${ind.category}</span>
                </div>
                <div class="tip-body">${(TOOLTIPS[idx+'-'+i]||{}).body || ind.desc}</div>
              </div>
            </span>
          </div>
          <div class="ind-weight-label" id="wlabel-${idx}-${i}" style="color:${s.color}">${ind.weight}%</div>
        </div>
        <div class="ind-bar-track">
          <div class="ind-bar-fill" id="wbar-${idx}-${i}" style="width:0%;background:linear-gradient(90deg,${hexToRGBA(s.color,0.7)},${s.color})"></div>
        </div>
        <input type="range" class="weight-slider" id="slider-${idx}-${i}"
          min="0" max="100" value="${ind.weight}"
          data-strat="${idx}" data-ind="${i}"
          style="--sc:${s.color};--sca:${hexToRGBA(s.color,0.25)}"
        />
        <div class="ind-desc">${ind.desc}</div>
      </div>
    `).join('')}
  `;

  // Animate bars
  setTimeout(() => {
    s.indicators.forEach((ind, i) => {
      const bar = $(`wbar-${idx}-${i}`);
      if (bar) bar.style.width = ind.weight + '%';
    });
  }, 100);

  // Slider events
  el.querySelectorAll('.weight-slider').forEach(slider => {
    slider.addEventListener('input', onSliderChange);
  });

  // Reset button
  const resetBtn = $('resetWeightsBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => resetWeights(idx));
  }

  updateWeightSum(idx);
}

function onSliderChange(e) {
  const idx = parseInt(e.target.dataset.strat);
  const i = parseInt(e.target.dataset.ind);
  const val = parseInt(e.target.value);
  STRATEGIES[idx].indicators[i].weight = val;
  const label = $(`wlabel-${idx}-${i}`);
  const bar = $(`wbar-${idx}-${i}`);
  if (label) label.textContent = val + '%';
  if (bar) bar.style.width = Math.min(val, 100) + '%';
  updateWeightSum(idx);
  updateRadarFromIndicators(idx);
}

function updateWeightSum(idx) {
  const s = STRATEGIES[idx];
  const total = s.indicators.reduce((sum, ind) => sum + ind.weight, 0);
  const label = $('weightSumLabel');
  const bar = $('weightSumBar');
  if (!label || !bar) return;
  label.textContent = `总权重：${total}%`;
  if (total === 100) {
    bar.style.background = 'rgba(16,185,129,0.08)';
    bar.style.borderColor = 'rgba(16,185,129,0.3)';
    label.style.color = '#10b981';
  } else if (total > 100) {
    bar.style.background = 'rgba(244,63,94,0.08)';
    bar.style.borderColor = 'rgba(244,63,94,0.3)';
    label.style.color = '#f43f5e';
  } else {
    bar.style.background = 'rgba(245,158,11,0.08)';
    bar.style.borderColor = 'rgba(245,158,11,0.3)';
    label.style.color = '#f59e0b';
  }
}

function updateRadarFromIndicators(idx) {
  const catMap = { '趋势类': 0, '动量类': 1, '波动类': 2, '量能类': 3, '情绪类': 4 };
  const s = STRATEGIES[idx];
  const raw = [0, 0, 0, 0, 0];
  s.indicators.forEach(ind => {
    const dim = catMap[ind.category];
    if (dim !== undefined) raw[dim] += ind.weight;
  });
  const total = raw.reduce((a, b) => a + b, 0);
  const normalized = total > 0 ? raw.map(w => Math.round(w / total * 50)) : s.weights.slice();
  if (radarChart) {
    radarChart.data.datasets[0].data = normalized;
    radarChart.update('none');
  }
}

// Default weights for each strategy (to restore on reset)
const DEFAULT_WEIGHTS = [
  [35, 30, 25, 10],
  [30, 25, 25, 20],
  [35, 30, 25, 10],
  [35, 30, 20, 15],
  [30, 25, 20, 25],
];

function resetWeights(idx) {
  const s = STRATEGIES[idx];
  const origWeights = DEFAULT_WEIGHTS[idx];
  s.indicators.forEach((ind, i) => {
    ind.weight = origWeights[i];
    const slider = $(`slider-${idx}-${i}`);
    const label  = $(`wlabel-${idx}-${i}`);
    const bar    = $(`wbar-${idx}-${i}`);
    if (slider) slider.value = origWeights[i];
    if (label)  label.textContent = origWeights[i] + '%';
    if (bar)    bar.style.width = origWeights[i] + '%';
  });
  updateWeightSum(idx);
  renderRadar(idx);
}

function renderRadar(idx) {
  const s = STRATEGIES[idx];
  const ctx = document.getElementById('radarChart').getContext('2d');

  if (radarChart) {
    radarChart.destroy();
  }

  radarChart = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: ['趋势跟随', '动量/震荡', '波动率', '成交量', '市场情绪'],
      datasets: [{
        label: s.name,
        data: s.weights,
        backgroundColor: hexToRGBA(s.color, 0.15),
        borderColor: s.color,
        borderWidth: 2.5,
        pointBackgroundColor: s.color,
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      animation: {
        duration: 600,
        easing: 'easeInOutQuart'
      },
      scales: {
        r: {
          min: 0,
          max: 50,
          ticks: {
            display: false,
            stepSize: 10
          },
          grid: {
            color: 'rgba(255,255,255,0.08)',
            circular: false
          },
          angleLines: {
            color: 'rgba(255,255,255,0.08)'
          },
          pointLabels: {
            color: '#94a3b8',
            font: {
              size: 11,
              family: 'Inter',
              weight: '500'
            }
          }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(5,8,16,0.95)',
          borderColor: hexToRGBA(s.color, 0.5),
          borderWidth: 1,
          titleColor: s.color,
          bodyColor: '#94a3b8',
          padding: 10,
          callbacks: {
            label: (ctx) => ` 权重: ${ctx.parsed.r}%`
          }
        }
      }
    }
  });
}

function renderStocks(stratIdx, market) {
  const data = STOCKS[stratIdx][market];
  const s = STRATEGIES[stratIdx];
  const grid = $('stocksGrid');

  // Destroy old sparkline charts
  sparkCharts.forEach(c => c.destroy());
  sparkCharts = [];

  grid.innerHTML = data.map((stock, i) => `
    <div class="stock-card fade-in" id="scard-${i}" style="
      --card-accent: linear-gradient(90deg, ${s.color}, ${hexToRGBA(s.color, 0.3)});
      animation-delay: ${i * 0.1}s;
      opacity: 0;
    ">
      <div class="stock-rank" style="background:${hexToRGBA(s.color,0.15)};color:${s.color};border:1px solid ${hexToRGBA(s.color,0.3)}">#${i+1}</div>

      <div class="stock-header">
        <div class="stock-code">
          <span>${stock.code}</span>
        </div>
        <div class="stock-name">${stock.name}</div>
        <div class="stock-sector">${stock.sector}</div>
      </div>

      <div class="stock-price-row">
        <div class="stock-price" style="color:${stock.positive ? '#10b981' : '#f43f5e'}">${stock.price}</div>
        <div class="stock-change ${stock.positive ? 'positive' : 'negative'}">${stock.change} YTD</div>
      </div>

      <div class="stock-sparkline">
        <canvas id="spark-${stratIdx}-${market}-${i}" height="40"></canvas>
      </div>

      <div class="stock-metrics">
        <div class="metric">
          <div class="metric-label">市值</div>
          <div class="metric-value">${stock.mktCap}</div>
        </div>
        <div class="metric">
          <div class="metric-label">市盈率</div>
          <div class="metric-value">${stock.pe}</div>
        </div>
        <div class="metric">
          <div class="metric-label">YTD收益</div>
          <div class="metric-value" style="color:${stock.positive ? '#10b981' : '#f43f5e'}">${stock.ytdReturn}</div>
        </div>
        <div class="metric">
          <div class="metric-label">成交量</div>
          <div class="metric-value">${stock.vol}</div>
        </div>
      </div>

      <div class="stock-signals">
        ${stock.signals.map((sig, si) => `
          <span class="signal-tag" style="background:${hexToRGBA(stock.signalColors[si] || s.color, 0.12)};color:${stock.signalColors[si] || s.color};border-color:${hexToRGBA(stock.signalColors[si] || s.color, 0.35)}">${sig}</span>
        `).join('')}
      </div>

      <div class="stock-reason">${stock.reason}</div>
    </div>
  `).join('');

  // Render sparklines after DOM is ready
  setTimeout(() => {
    data.forEach((stock, i) => {
      const canvas = document.getElementById(`spark-${stratIdx}-${market}-${i}`);
      if (!canvas) return;

      const isPositive = stock.positive;
      const color = isPositive ? '#10b981' : '#f43f5e';
      const sparkData = stock.spark;

      const chart = new Chart(canvas.getContext('2d'), {
        type: 'line',
        data: {
          labels: sparkData.map((_, idx) => idx),
          datasets: [{
            data: sparkData,
            borderColor: color,
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
            backgroundColor: (context) => {
              const gradient = context.chart.ctx.createLinearGradient(0, 0, 0, 40);
              gradient.addColorStop(0, hexToRGBA(color, 0.3));
              gradient.addColorStop(1, hexToRGBA(color, 0));
              return gradient;
            },
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 800 },
          scales: {
            x: { display: false },
            y: { display: false }
          },
          plugins: {
            legend: { display: false },
            tooltip: { enabled: false }
          }
        }
      });
      sparkCharts.push(chart);
    });
  }, 50);
}

// ==========================================
// TAB ACTIVATION
// ==========================================
function activateStrategyTab(idx) {
  const s = STRATEGIES[idx];

  // Update tabs
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === idx);
    if (i === idx) {
      btn.style.background = hexToRGBA(s.color, 0.12);
      btn.style.borderColor = hexToRGBA(s.color, 0.5);
      btn.style.color = s.color;
      btn.style.boxShadow = `0 0 20px ${hexToRGBA(s.color, 0.15)}`;
    } else {
      btn.style.background = '';
      btn.style.borderColor = '';
      btn.style.color = '';
      btn.style.boxShadow = '';
    }
  });

  // Update market tabs color
  document.querySelectorAll('.market-btn.active').forEach(btn => {
    btn.style.background = hexToRGBA(s.color, 0.15);
    btn.style.borderColor = hexToRGBA(s.color, 0.5);
    btn.style.color = s.color;
    btn.style.boxShadow = `0 0 15px ${hexToRGBA(s.color, 0.2)}`;
  });

  // Render all components
  renderStrategyDetail(idx);
  renderRadar(idx);
  renderIndicators(idx);
  renderStocks(idx, currentMarket);

  // Update stock section desc
  $('stockSectionDesc').textContent = `【${s.icon} ${s.name}】策略下，各市场2025年最具代表性的典型标的`;
}

function activateMarketTab(market) {
  currentMarket = market;
  const s = STRATEGIES[currentStrategy];

  document.querySelectorAll('.market-btn').forEach(btn => {
    const isActive = btn.dataset.market === market;
    btn.classList.toggle('active', isActive);
    if (isActive) {
      btn.style.background = hexToRGBA(s.color, 0.15);
      btn.style.borderColor = hexToRGBA(s.color, 0.5);
      btn.style.color = s.color;
      btn.style.boxShadow = `0 0 15px ${hexToRGBA(s.color, 0.2)}`;
    } else {
      btn.style.background = '';
      btn.style.borderColor = '';
      btn.style.color = '';
      btn.style.boxShadow = '';
    }
  });

  renderStocks(currentStrategy, market);
}

// ==========================================
// EVENT LISTENERS
// ==========================================
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentStrategy = parseInt(btn.dataset.style);
    activateStrategyTab(currentStrategy);
  });
});

document.querySelectorAll('.market-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    activateMarketTab(btn.dataset.market);
  });
});

// ==========================================
// SCROLL ANIMATION
// ==========================================
function setupScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.legend-card').forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = `opacity 0.5s ease ${i * 0.1}s, transform 0.5s ease ${i * 0.1}s`;
    observer.observe(el);
  });
}

// ==========================================
// INIT
// ==========================================
function init() {
  createParticles();
  activateStrategyTab(0);
  setupScrollAnimations();

  // Typewriter effect for hero
  const title = document.querySelector('.gradient-text');
  if (title) {
    const text = title.textContent;
    title.textContent = '';
    let i = 0;
    const type = () => {
      if (i < text.length) {
        title.textContent += text[i++];
        setTimeout(type, 60);
      }
    };
    setTimeout(type, 500);
  }
}

document.addEventListener('DOMContentLoaded', init);
