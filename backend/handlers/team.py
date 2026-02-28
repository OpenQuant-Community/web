# 團隊成員 Handler
# Author: @yutiansut @quantaxis
from .base import BaseHandler
import config


class TeamHandler(BaseHandler):
    """GET /api/team"""
    def get(self):
        try:
            team = list(self.oq_db[config.OQ_TEAM].find(
                {}, {'_id': 0}
            ).sort('order', 1))
            self.write_json(team)
        except Exception as e:
            self.write_error_json(str(e), 500)
