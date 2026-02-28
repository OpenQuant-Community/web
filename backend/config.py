# 開源量化基金會 - 後端配置
# Author: @yutiansut @quantaxis
import os

# MongoDB 配置
MONGO_IP = os.getenv('MONGODB', '192.168.2.27')
MONGO_PORT = int(os.getenv('MONGODBPORT', 27017))
MONGO_URI = 'mongodb://{}:{}'.format(MONGO_IP, MONGO_PORT)

# QIFI 數據庫 (已存在)
QIFI_DB = 'quantaxis'
QIFI_COLLECTION = 'account'

# 基金會數據庫 (新建)
OQ_DB = 'openquant'
OQ_NEWS = 'news'
OQ_PROJECTS = 'projects'
OQ_TEAM = 'team'
OQ_CONTACTS = 'contacts'
OQ_USERS = 'users'

# 服務配置
PORT = int(os.getenv('OQ_PORT', 3006))
ADDRESS = os.getenv('OQ_ADDRESS', '0.0.0.0')
DEBUG = os.getenv('OQ_DEBUG', 'true').lower() == 'true'
