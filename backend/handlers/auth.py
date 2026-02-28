# 登录认证 Handler
# Author: @yutiansut @quantaxis
import hashlib
import uuid
import config
from .base import BaseHandler


def hash_password(password):
    """SHA256 密码哈希"""
    return hashlib.sha256(password.encode('utf-8')).hexdigest()


class LoginHandler(BaseHandler):
    """POST /api/auth/login"""
    def post(self):
        try:
            data = self.get_json_body()
            username = data.get('username', '')
            password = data.get('password', '')

            if not username or not password:
                self.write_error_json('username and password required', 400)
                return

            # 从 MongoDB users 集合查询用户
            users_col = self.oq_db[config.OQ_USERS]
            user = users_col.find_one({'username': username})

            if not user:
                self.write_error_json('用户不存在', 401)
                return

            # 验证密码
            if user.get('password') != hash_password(password):
                self.write_error_json('密码错误', 401)
                return

            # 检查用户状态
            if user.get('status') == 'disabled':
                self.write_error_json('账户已被禁用', 403)
                return

            token = str(uuid.uuid4())
            self.write_json({
                'token': token,
                'username': username,
                'role': user.get('role', 'user'),
                'name': user.get('name', username)
            })
        except Exception as e:
            self.write_error_json(str(e), 500)


class RegisterHandler(BaseHandler):
    """POST /api/auth/register - 用户注册"""
    def post(self):
        try:
            data = self.get_json_body()
            username = data.get('username', '').strip()
            password = data.get('password', '')
            name = data.get('name', username)

            if not username or not password:
                self.write_error_json('username and password required', 400)
                return

            if len(password) < 6:
                self.write_error_json('密码长度不能少于6位', 400)
                return

            users_col = self.oq_db[config.OQ_USERS]

            # 检查用户名是否已存在
            if users_col.find_one({'username': username}):
                self.write_error_json('用户名已存在', 409)
                return

            # 创建用户 (默认 role=user)
            user_doc = {
                'username': username,
                'password': hash_password(password),
                'name': name,
                'role': 'user',
                'status': 'active'
            }
            users_col.insert_one(user_doc)

            token = str(uuid.uuid4())
            self.write_json({
                'token': token,
                'username': username,
                'role': 'user',
                'name': name
            })
        except Exception as e:
            self.write_error_json(str(e), 500)


class UserListHandler(BaseHandler):
    """GET /api/users - 管理员查看所有用户"""
    def get(self):
        try:
            users_col = self.oq_db[config.OQ_USERS]
            users = list(users_col.find({}, {'password': 0, '_id': 0}))
            self.write_json(users)
        except Exception as e:
            self.write_error_json(str(e), 500)

    def post(self):
        """POST /api/users - 管理员创建用户"""
        try:
            data = self.get_json_body()
            username = data.get('username', '').strip()
            password = data.get('password', '')
            name = data.get('name', username)
            role = data.get('role', 'user')

            if not username or not password:
                self.write_error_json('username and password required', 400)
                return

            users_col = self.oq_db[config.OQ_USERS]
            if users_col.find_one({'username': username}):
                self.write_error_json('用户名已存在', 409)
                return

            user_doc = {
                'username': username,
                'password': hash_password(password),
                'name': name,
                'role': role,
                'status': 'active'
            }
            users_col.insert_one(user_doc)
            self.write_json({'username': username, 'role': role, 'name': name})
        except Exception as e:
            self.write_error_json(str(e), 500)

    def put(self):
        """PUT /api/users - 管理员修改用户信息"""
        try:
            data = self.get_json_body()
            username = data.get('username', '')
            if not username:
                self.write_error_json('username required', 400)
                return

            users_col = self.oq_db[config.OQ_USERS]
            update_fields = {}
            if 'name' in data:
                update_fields['name'] = data['name']
            if 'role' in data:
                update_fields['role'] = data['role']
            if 'status' in data:
                update_fields['status'] = data['status']
            if 'password' in data and data['password']:
                update_fields['password'] = hash_password(data['password'])

            if not update_fields:
                self.write_error_json('没有需要更新的字段', 400)
                return

            result = users_col.update_one(
                {'username': username},
                {'$set': update_fields}
            )
            if result.matched_count == 0:
                self.write_error_json('用户不存在', 404)
                return

            self.write_json({'username': username, 'updated': list(update_fields.keys())})
        except Exception as e:
            self.write_error_json(str(e), 500)
