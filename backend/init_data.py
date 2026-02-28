#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
开源量化基金会 - 数据初始化脚本
Author: @yutiansut @quantaxis

用法: python init_data.py
"""
import hashlib
import pymongo
import config


def hash_password(password):
    """SHA256 密码哈希"""
    return hashlib.sha256(password.encode('utf-8')).hexdigest()


def init_team(db):
    """初始化团队成员数据"""
    collection = db[config.OQ_TEAM]
    collection.drop()

    team = [
        {
            'name': 'yutiansut',
            'role': '创始人 / 首席架构师',
            'bio': '开源量化基金会创始人，QUANTAXIS 开源项目发起人，拥有多年量化投研经验，专注于量化基础设施建设。',
            'avatar': '',
            'links': {'github': 'https://github.com/yutiansut'},
            'category': 'core',
            'order': 1
        },
        {
            'name': 'OpenQuant Team',
            'role': '核心开发',
            'bio': '负责基金会技术平台的开发与维护，推动开源量化项目生态建设。',
            'avatar': '',
            'links': {'github': 'https://github.com/QUANTAXIS'},
            'category': 'core',
            'order': 2
        },
        {
            'name': '策略研究组',
            'role': '量化策略研究',
            'bio': '专注于多因子模型、统计套利、趋势跟踪等量化策略的研究与开发。',
            'avatar': '',
            'links': {},
            'category': 'core',
            'order': 3
        },
    ]

    collection.insert_many(team)
    print(f'  插入 {len(team)} 个团队成员')


def init_guide_projects(db):
    """初始化第一期项目指南数据"""
    collection = db[config.OQ_PROJECTS]
    collection.drop()

    projects = [
        # ===== QUANTAXIS 自有项目 =====
        {
            'name': 'QUANTAXIS',
            'description': '全栈量化解决方案，支持股票/期货/期权的数据采集、回测、模拟、实盘全流程。',
            'url': 'https://github.com/QUANTAXIS/QUANTAXIS',
            'stars': 5200, 'forks': 1200,
            'language': 'Python',
            'tags': ['量化框架', '回测', '数据'],
            'category': 'quantaxis',
            'guide_phase': 0
        },
        {
            'name': 'QIFI',
            'description': '量化金融标准化接口定义，统一账户、持仓、订单、成交的数据格式。',
            'url': 'https://github.com/QUANTAXIS/QIFI',
            'stars': 320, 'forks': 80,
            'language': 'Python',
            'tags': ['标准', 'JSON', 'MongoDB'],
            'category': 'quantaxis',
            'guide_phase': 0
        },
        {
            'name': 'QARUN',
            'description': '量化策略部署与运行框架，支持从回测到实盘的一键切换。',
            'url': 'https://github.com/QUANTAXIS/qarun',
            'stars': 180, 'forks': 45,
            'language': 'Rust',
            'tags': ['实盘', '部署', 'CTP'],
            'category': 'quantaxis',
            'guide_phase': 0
        },
        # ===== 第一期项目指南 =====
        {
            'name': 'tushare',
            'description': '金融大数据社区，为量化研究人员提供便捷的Python财经数据接口。覆盖股票、基金、期货、债券、数字货币等多个领域。',
            'url': 'https://github.com/waditu/tushare',
            'stars': 0, 'forks': 0,
            'language': 'Python',
            'tags': ['数据接口', '股票', '期货', '基金'],
            'category': 'data',
            'guide_phase': 1,
            'features': [
                '覆盖A股/港股/基金/期货/债券等多品种',
                '提供历史行情、财务数据、宏观经济等数据',
                'tushare pro 提供更稳定的专业数据服务',
                '社区活跃，文档完善'
            ]
        },
        {
            'name': 'akshare',
            'description': '开源财经数据接口库，基于Python实现的金融数据采集工具。数据源丰富，接口简洁。',
            'url': 'https://github.com/akfamily/akshare',
            'stars': 0, 'forks': 0,
            'language': 'Python',
            'tags': ['数据接口', '免费', '多数据源'],
            'category': 'data',
            'guide_phase': 1,
            'features': [
                '完全免费开源，无需注册',
                '支持100+数据源接入',
                '覆盖国内外金融市场数据',
                '持续更新维护，文档详尽'
            ]
        },
        {
            'name': 'vnpy',
            'description': '基于Python的开源量化交易平台开发框架。功能全面的量化交易解决方案，社区最活跃。',
            'url': 'https://github.com/vnpy/vnpy',
            'stars': 0, 'forks': 0,
            'language': 'Python',
            'tags': ['交易框架', 'CTP', 'GUI', '策略'],
            'category': 'framework',
            'guide_phase': 1,
            'features': [
                '内置多种交易接口(CTP/XTP/飞鼠等)',
                '提供完整的GUI图形界面',
                '支持策略回测与实盘交易',
                '模块化设计，可灵活扩展'
            ]
        },
        {
            'name': 'wondertrader',
            'description': '高性能量化交易开发框架，以C++为核心引擎，提供Python接口。强调高性能与低延迟。',
            'url': 'https://github.com/wondertrader/wondertrader',
            'stars': 0, 'forks': 0,
            'language': 'C++/Python',
            'tags': ['高性能', 'C++', 'HFT', 'CTA'],
            'category': 'framework',
            'guide_phase': 1,
            'features': [
                'C++核心引擎，性能极致',
                '支持CTA/SEL/HFT/UFT多种策略',
                '完整的回测与实盘框架',
                '提供Python API便捷开发'
            ]
        },
        {
            'name': 'ctpbee',
            'description': '简单易用的CTP交易接口封装框架，让CTP交易变得像蜜蜂采蜜一样简单。',
            'url': 'https://github.com/ctpbee/ctpbee',
            'stars': 0, 'forks': 0,
            'language': 'Python',
            'tags': ['CTP', '简单易用', '期货'],
            'category': 'framework',
            'guide_phase': 1,
            'features': [
                '极简API设计，快速上手',
                '内置行情录制与回放功能',
                '支持多账户管理',
                '提供Web管理界面'
            ]
        },
        {
            'name': 'easytrader',
            'description': '提供同花顺客户端/雪球的基金股票自动化程序化交易，实现自动登录、自动下单等功能。',
            'url': 'https://github.com/shidenggui/easytrader',
            'stars': 0, 'forks': 0,
            'language': 'Python',
            'tags': ['自动化', '股票', '同花顺'],
            'category': 'framework',
            'guide_phase': 1,
            'features': [
                '支持同花顺/雪球等客户端',
                '自动登录、下单、撤单',
                '适合个人投资者使用',
                '简单的API接口'
            ]
        },
        {
            'name': 'openctp',
            'description': '开放CTP生态系统，提供与CTP完全兼容的模拟交易环境，支持7x24小时不间断模拟交易。',
            'url': 'https://github.com/openctp/openctp',
            'stars': 0, 'forks': 0,
            'language': 'C++/Python',
            'tags': ['CTP', '模拟交易', '7x24', '开放平台'],
            'category': 'ctp',
            'guide_phase': 1,
            'features': [
                '完全兼容CTP接口标准',
                '7x24小时模拟交易环境',
                '支持多个交易所品种',
                '为开发者提供免费测试环境'
            ]
        },
        {
            'name': 'LocalCTP',
            'description': '本地化CTP模拟交易系统，无需联网即可进行CTP接口的开发和测试。',
            'url': 'https://github.com/dearleeyoung/LocalCTP',
            'stars': 0, 'forks': 0,
            'language': 'C++',
            'tags': ['CTP', '本地模拟', '离线'],
            'category': 'ctp',
            'guide_phase': 1,
            'features': [
                '无需联网，本地运行',
                '完整CTP接口模拟',
                '支持行情回放与撮合',
                '方便本地开发调试'
            ]
        },
        {
            'name': 'tqsdk',
            'description': '天勤量化交易SDK，快期技术出品的专业量化交易开发工具包。内置回测框架，支持实盘交易。',
            'url': 'https://github.com/shinnytech/tqsdk-python',
            'stars': 0, 'forks': 0,
            'language': 'Python',
            'tags': ['行情', '回测', '实盘', '快期'],
            'category': 'ctp',
            'guide_phase': 1,
            'features': [
                '免费提供实时行情数据',
                '内置完整回测引擎',
                '支持模拟和实盘交易',
                'Jupyter Notebook 友好'
            ]
        },
        {
            'name': 'ctp2rs (ctprs + openmdgateway)',
            'description': 'CTP接口的Rust语言绑定和开放行情网关。为Rust量化开发者提供高性能的CTP接口调用能力。',
            'url': 'https://github.com/pseudocodes/ctp2rs',
            'stars': 0, 'forks': 0,
            'language': 'Rust',
            'tags': ['Rust', 'CTP', '高性能', '行情网关'],
            'category': 'ctp',
            'guide_phase': 1,
            'features': [
                'Rust原生CTP接口绑定',
                '零成本抽象，极致性能',
                '配套openmdgateway行情网关',
                '适合高频与低延迟场景'
            ]
        },
        {
            'name': 'KlineChart',
            'description': '高性能、轻量级的K线图表库，基于HTML5 Canvas实现。支持丰富的技术指标和绘图工具。',
            'url': 'https://github.com/klinecharts/KLineChart',
            'stars': 0, 'forks': 0,
            'language': 'JavaScript/TS',
            'tags': ['K线', 'Canvas', '技术指标', '图表'],
            'category': 'visual',
            'guide_phase': 1,
            'features': [
                '高性能Canvas渲染引擎',
                '内置50+技术指标',
                '支持自定义绘图工具',
                '零依赖，体积小巧'
            ]
        },
    ]

    collection.insert_many(projects)
    phase1_count = len([p for p in projects if p.get('guide_phase') == 1])
    print(f'  插入 {len(projects)} 个项目 (其中第一期指南项目: {phase1_count} 个)')


def init_news(db):
    """初始化新闻文章"""
    collection = db[config.OQ_NEWS]
    collection.drop()

    news = [
        {
            'title': '第一期项目指南正式发布',
            'summary': 'OpenQuant Community 首批推荐11个开源项目，涵盖tushare、vnpy、wondertrader、openctp、akshare、KlineChart、ctpbee、easytrader、tqsdk、LocalCTP、ctp2rs等核心项目。',
            'content': '经过社区评审和技术调研，OpenQuant Community 正式发布第一期项目指南，推荐11个优秀的开源量化项目。这些项目覆盖了数据获取、交易框架、CTP接口、K线可视化等量化核心领域，为量化开发者提供了完整的技术栈参考。',
            'category': '社区动态',
            'date': '2026-02-26',
            'status': 'published',
            'author': '@yutiansut @quantaxis'
        },
        {
            'title': 'QUANTAXIS 5.0 全新发布',
            'summary': '全新架构升级，Rust 回测引擎正式集成，性能提升 10 倍。',
            'content': 'QUANTAXIS 5.0 带来了全新的 Rust 回测引擎，支持更高效的策略回测。新版本还增加了多品种支持与分布式回测能力。',
            'category': '技术更新',
            'date': '2026-02-20',
            'status': 'published',
            'author': '@yutiansut @quantaxis'
        },
        {
            'title': '2026年一季度市场展望',
            'summary': '宏观经济环境分析，量化策略配置建议。',
            'content': '从宏观角度分析 2026 年一季度市场，结合多因子模型最新研究成果，为投资者提供量化策略配置建议。',
            'category': '市场观点',
            'date': '2026-02-15',
            'status': 'published',
            'author': '@yutiansut @quantaxis'
        },
        {
            'title': '开源社区年度回顾',
            'summary': '2025年度社区贡献总结。',
            'content': '回顾 2025 年 QUANTAXIS 开源社区的发展，新增核心贡献者介绍与 2026 年技术路线规划。',
            'category': '社区动态',
            'date': '2026-01-30',
            'status': 'published',
            'author': '@yutiansut @quantaxis'
        },
        {
            'title': '量化开发者大会 2026',
            'summary': '年度量化开发者大会将于 2026 年 4 月在上海举办。',
            'content': '第三届 QUANTAXIS 量化开发者大会即将举办，届时将有多位业界专家分享最新研究成果。',
            'category': '活动公告',
            'date': '2026-01-15',
            'status': 'published',
            'author': '@yutiansut @quantaxis'
        }
    ]

    collection.insert_many(news)
    print(f'  插入 {len(news)} 篇新闻文章')


def init_users(db):
    """初始化用户账户数据"""
    collection = db[config.OQ_USERS]
    collection.drop()

    users = [
        {
            'username': 'admin',
            'password': hash_password('admin'),
            'name': '管理员',
            'role': 'admin',
            'status': 'active'
        },
        {
            'username': 'user',
            'password': hash_password('user123'),
            'name': '普通用户',
            'role': 'user',
            'status': 'active'
        },
        {
            'username': 'yutiansut',
            'password': hash_password('quantaxis'),
            'name': 'yutiansut',
            'role': 'admin',
            'status': 'active'
        },
    ]

    collection.insert_many(users)
    # 创建唯一索引
    collection.create_index('username', unique=True)
    print(f'  插入 {len(users)} 个用户账户')
    for u in users:
        print(f'    - {u["username"]} (role: {u["role"]})')


def main():
    print('=' * 60)
    print('  开源量化基金会 - 数据初始化')
    print('  Author: @yutiansut @quantaxis')
    print('=' * 60)
    print(f'  MongoDB: {config.MONGO_URI}')
    print(f'  Database: {config.OQ_DB}')
    print()

    client = pymongo.MongoClient(config.MONGO_URI)
    db = client[config.OQ_DB]

    print('初始化用户账户...')
    init_users(db)

    print('初始化团队成员...')
    init_team(db)

    print('初始化项目(含第一期项目指南)...')
    init_guide_projects(db)

    print('初始化新闻文章...')
    init_news(db)

    print()
    print('数据初始化完成!')
    print('=' * 60)

    client.close()


if __name__ == '__main__':
    main()
