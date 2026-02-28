# 開源項目 Handler
# Author: @yutiansut @quantaxis
from .base import BaseHandler
import config


class ProjectHandler(BaseHandler):
    """GET /api/projects"""
    def get(self):
        try:
            projects = list(self.oq_db[config.OQ_PROJECTS].find(
                {}, {'_id': 0}
            ).sort('stars', -1))
            self.write_json(projects)
        except Exception as e:
            self.write_error_json(str(e), 500)
