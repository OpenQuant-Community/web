# 聯繫表單 Handler
# Author: @yutiansut @quantaxis
import datetime
from .base import BaseHandler
import config


class ContactHandler(BaseHandler):
    """POST /api/contact - 提交聯繫表單"""
    def post(self):
        try:
            data = self.get_json_body()
            if not data.get('name') or not data.get('email') or not data.get('message'):
                self.write_error_json('name, email, message are required', 400)
                return

            data['created_at'] = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            data['status'] = 'unread'
            self.oq_db[config.OQ_CONTACTS].insert_one(data)
            self.write_json({'message': 'Contact submitted successfully'}, 201)
        except Exception as e:
            self.write_error_json(str(e), 500)

    def get(self):
        """GET /api/contact - 管理員查看聯繫留言"""
        try:
            contacts = list(self.oq_db[config.OQ_CONTACTS].find(
                {}, {'_id': 0}
            ).sort('created_at', -1).limit(100))
            self.write_json(contacts)
        except Exception as e:
            self.write_error_json(str(e), 500)
