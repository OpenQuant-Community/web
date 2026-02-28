# 新聞 CRUD Handler
# Author: @yutiansut @quantaxis
import datetime
from bson import ObjectId
from .base import BaseHandler
import config


class NewsHandler(BaseHandler):
    """GET/POST /api/news"""
    def get(self):
        try:
            category = self.get_argument('category', None)
            status = self.get_argument('status', None)
            limit = int(self.get_argument('limit', 50))

            query = {}
            if category:
                query['category'] = category
            if status:
                query['status'] = status

            news_list = list(self.oq_db[config.OQ_NEWS].find(
                query, {'_id': 0}
            ).sort('date', -1).limit(limit))

            self.write_json(news_list)
        except Exception as e:
            self.write_error_json(str(e), 500)

    def post(self):
        try:
            data = self.get_json_body()
            data['created_at'] = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            data['date'] = data.get('date', datetime.date.today().strftime('%Y-%m-%d'))
            data.setdefault('status', 'draft')

            result = self.oq_db[config.OQ_NEWS].insert_one(data)
            data['_id'] = str(result.inserted_id)
            self.write_json(data, 201)
        except Exception as e:
            self.write_error_json(str(e), 500)


class NewsDetailHandler(BaseHandler):
    """PUT/DELETE /api/news/<id>"""
    def put(self, news_id):
        try:
            data = self.get_json_body()
            data['updated_at'] = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            result = self.oq_db[config.OQ_NEWS].update_one(
                {'_id': ObjectId(news_id)},
                {'$set': data}
            )
            if result.modified_count:
                self.write_json({'message': 'updated'})
            else:
                self.write_error_json('Not found', 404)
        except Exception as e:
            self.write_error_json(str(e), 500)

    def delete(self, news_id):
        try:
            result = self.oq_db[config.OQ_NEWS].delete_one(
                {'_id': ObjectId(news_id)}
            )
            if result.deleted_count:
                self.write_json({'message': 'deleted'})
            else:
                self.write_error_json('Not found', 404)
        except Exception as e:
            self.write_error_json(str(e), 500)
