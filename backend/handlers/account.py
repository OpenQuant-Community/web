# QIFI 賬戶查詢 Handler - 複用 MOMManagerIndex/QAQIFI_Handler 模式
# Author: @yutiansut @quantaxis
from .base import BaseHandler
from bson import ObjectId
import config


class AccountListHandler(BaseHandler):
    """GET /api/accounts - 獲取所有 QIFI 賬戶列表"""
    def get(self):
        try:
            portfolio = self.get_argument('portfolio', None)
            query = {}
            if portfolio:
                query['portfolio'] = portfolio

            accounts = list(self.db[config.QIFI_COLLECTION].find(
                query,
                {
                    '_id': 0,
                    'account_cookie': 1,
                    'investor_name': 1,
                    'broker_name': 1,
                    'portfolio': 1,
                    'trading_day': 1,
                    'updatetime': 1,
                    'accounts.balance': 1,
                    'accounts.available': 1,
                    'accounts.margin': 1,
                    'accounts.risk_ratio': 1,
                    'accounts.float_profit': 1,
                    'accounts.position_profit': 1,
                    'status': 1
                }
            ).sort('updatetime', -1))
            self.write_json(accounts)
        except Exception as e:
            self.write_error_json(str(e), 500)


class AccountDetailHandler(BaseHandler):
    """GET /api/accounts/<account_cookie> - 獲取單個 QIFI 賬戶詳情"""
    def get(self, account_cookie):
        try:
            account = self.db[config.QIFI_COLLECTION].find_one(
                {'account_cookie': account_cookie},
                {'_id': 0}
            )
            if account:
                self.write_json(account)
            else:
                self.write_error_json('Account not found', 404)
        except Exception as e:
            self.write_error_json(str(e), 500)


class PositionHandler(BaseHandler):
    """GET /api/positions/<account_cookie> - 獲取賬戶持倉"""
    def get(self, account_cookie):
        try:
            account = self.db[config.QIFI_COLLECTION].find_one(
                {'account_cookie': account_cookie},
                {'_id': 0, 'positions': 1}
            )
            if account:
                positions = account.get('positions', {})
                # 轉為列表格式，過濾空倉
                pos_list = []
                for key, pos in positions.items():
                    if pos.get('volume_long', 0) > 0 or pos.get('volume_short', 0) > 0:
                        pos['key'] = key
                        pos_list.append(pos)
                self.write_json(pos_list)
            else:
                self.write_error_json('Account not found', 404)
        except Exception as e:
            self.write_error_json(str(e), 500)


class OrderHandler(BaseHandler):
    """GET /api/orders/<account_cookie> - 獲取賬戶訂單"""
    def get(self, account_cookie):
        try:
            account = self.db[config.QIFI_COLLECTION].find_one(
                {'account_cookie': account_cookie},
                {'_id': 0, 'orders': 1}
            )
            if account:
                orders = account.get('orders', {})
                order_list = list(orders.values())
                self.write_json(order_list)
            else:
                self.write_error_json('Account not found', 404)
        except Exception as e:
            self.write_error_json(str(e), 500)


class TradeHandler(BaseHandler):
    """GET /api/trades/<account_cookie> - 獲取賬戶成交"""
    def get(self, account_cookie):
        try:
            account = self.db[config.QIFI_COLLECTION].find_one(
                {'account_cookie': account_cookie},
                {'_id': 0, 'trades': 1}
            )
            if account:
                trades = account.get('trades', {})
                trade_list = list(trades.values())
                self.write_json(trade_list)
            else:
                self.write_error_json('Account not found', 404)
        except Exception as e:
            self.write_error_json(str(e), 500)
