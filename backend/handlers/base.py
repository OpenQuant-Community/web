# 基礎 Handler - 複用 QABaseHandler 模式
# Author: @yutiansut @quantaxis
import json
import datetime
from tornado.web import RequestHandler


class CJsonEncoder(json.JSONEncoder):
    """自定義 JSON 編碼器，處理 datetime 和 ObjectId"""
    def default(self, obj):
        if isinstance(obj, datetime.datetime):
            return obj.strftime('%Y-%m-%d %H:%M:%S')
        elif isinstance(obj, datetime.date):
            return obj.strftime('%Y-%m-%d')
        else:
            return json.JSONEncoder.default(self, obj)


class BaseHandler(RequestHandler):
    """
    基礎請求處理器，複用 QABaseHandler 的 CORS 和數據庫訪問模式
    """
    @property
    def db(self):
        return self.application.db

    @property
    def oq_db(self):
        return self.application.oq_db

    def set_default_headers(self):
        self.set_header('Access-Control-Allow-Origin', '*')
        self.set_header('Access-Control-Allow-Methods',
                        'POST, GET, OPTIONS, DELETE, PUT, PATCH')
        self.set_header('Access-Control-Allow-Headers',
                        'Content-Type, Authorization, X-Requested-With')
        self.set_header('Content-Type', 'application/json; charset=UTF-8')
        self.set_header('Server', 'OpenQuant')

    def options(self, *args, **kwargs):
        self.set_status(204)
        self.finish()

    def write_json(self, data, status=200):
        self.set_status(status)
        self.write(json.dumps(
            {'code': 0, 'data': data, 'status': status},
            cls=CJsonEncoder,
            ensure_ascii=False
        ))

    def write_error_json(self, message, status=400):
        self.set_status(status)
        self.write(json.dumps(
            {'error': message, 'status': status},
            ensure_ascii=False
        ))

    def get_json_body(self):
        """解析 JSON 請求體"""
        try:
            return json.loads(self.request.body.decode('utf-8'))
        except Exception:
            return {}
