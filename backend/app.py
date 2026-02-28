#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
開源量化基金會 - Tornado 後端服務
Author: @yutiansut @quantaxis

複用 qaserver/QAWebServer 的 start_server 模式
"""
import asyncio
import tornado.ioloop
import tornado.web
from tornado.options import define, options, parse_command_line
import pymongo

import config
from handlers.account import (
    AccountListHandler, AccountDetailHandler,
    PositionHandler, OrderHandler, TradeHandler
)
from handlers.news import NewsHandler, NewsDetailHandler
from handlers.project import ProjectHandler
from handlers.team import TeamHandler
from handlers.contact import ContactHandler
from handlers.auth import LoginHandler, RegisterHandler, UserListHandler


# 路由定義
handlers = [
    # QIFI 賬戶數據 (從 MongoDB quantaxis.account 讀取)
    (r'/api/accounts', AccountListHandler),
    (r'/api/accounts/(.*)', AccountDetailHandler),
    (r'/api/positions/(.*)', PositionHandler),
    (r'/api/orders/(.*)', OrderHandler),
    (r'/api/trades/(.*)', TradeHandler),

    # 基金會內容管理
    (r'/api/news', NewsHandler),
    (r'/api/news/(.*)', NewsDetailHandler),
    (r'/api/projects', ProjectHandler),
    (r'/api/team', TeamHandler),
    (r'/api/contact', ContactHandler),

    # 認證
    (r'/api/auth/login', LoginHandler),
    (r'/api/auth/register', RegisterHandler),

    # 用户管理 (管理员)
    (r'/api/users', UserListHandler),
]

define('port', default=config.PORT, type=int, help='服務器端口')
define('address', default=config.ADDRESS, type=str, help='服務器地址')


def make_app():
    """創建 Tornado Application"""
    client = pymongo.MongoClient(config.MONGO_URI)

    app = tornado.web.Application(
        handlers=handlers,
        debug=config.DEBUG,
        autoreload=config.DEBUG,
        compress_response=True
    )

    # 掛載數據庫到 application (複用 QABaseHandler 的 self.application.db 模式)
    app.db = client[config.QIFI_DB]        # quantaxis 數據庫 (QIFI 賬戶)
    app.oq_db = client[config.OQ_DB]       # openquant 數據庫 (基金會數據)

    return app


def main():
    asyncio.set_event_loop(asyncio.new_event_loop())
    parse_command_line()

    port = options.port
    address = options.address

    app = make_app()

    print('=' * 60)
    print('  開源量化基金會 Backend Server')
    print('  Author: @yutiansut @quantaxis')
    print('=' * 60)
    print(f'  MongoDB: {config.MONGO_URI}')
    print(f'  QIFI DB: {config.QIFI_DB}.{config.QIFI_COLLECTION}')
    print(f'  OQ DB:   {config.OQ_DB}')
    print(f'  Server:  http://{address}:{port}')
    print('=' * 60)

    app.listen(port, address=address)
    tornado.ioloop.IOLoop.current().start()


if __name__ == '__main__':
    main()
