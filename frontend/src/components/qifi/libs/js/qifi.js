import { Subscribe, Symbol } from '../tools/matchingSymbol'
import { websocketsend } from './websocket'
import store from '@/store'
import dayjs from 'dayjs'
// qifi数据处理
export class Qifi {
  constructor (data) {
    const account = store.state.d2admin.qifi.account
    const type = Object.prototype.toString.call(data.data)
    let result = type === '[object Array]' ? data.data : [data.data]
    result = result.filter(item => {
      return item.account_cookie === account
    })
    this.res = result[0]
  }

  getAccountInfo () {
    const args = [
      'frozen_margin',
      'frozen_commission',
      'frozen_premium',
      'deposit',
      'withdraw',
      'WithdrawQuota',
      'premium',
      'currency'
    ]
    if (!this.res) return
    const accounts = this.res.accounts
    accounts.profit = accounts.close_profit + accounts.float_profit - accounts.commission
    accounts.updatetime = this.res.updatetime.split('.')[0]
    accounts.investor_name = this.res.investor_name
    args.forEach(item => {
      delete accounts[item]
    })
    return accounts
  }

  getTrades () {
    if (!this.res) return
    let trades = Object.values(this.res.trades)
    trades = trades.map(item => {
      item.trade_date_time = dayjs(item.trade_date_time / 10e5).format(
        'YYYY-MM-DD HH:mm:ss'
      )
      return item
    })
    trades = trades.sort((a, b) => {
      return (
        dayjs(b.trade_date_time).valueOf() - dayjs(a.trade_date_time).valueOf()
      )
    })
    return trades
  }

  getPositions () {
    if (!this.res) return
    let positions = Object.values(this.res.positions)
    positions = positions.map(item => {
      item.trade_date_time = dayjs(item.trade_date_time / 10e5).format(
        'YYYY-MM-DD HH:mm:ss'
      )
      return item
    })
    positions = positions.sort((a, b) => {
      return (a.instrument_id + '').localeCompare(b.instrument_id + '')
    })
    return positions
  }

  getOrders () {
    if (!this.res) return
    let orders = Object.values(this.res.orders)
    orders = orders.map(item => {
      item.insert_date_time = dayjs(item.insert_date_time / 10e5).format(
        'YYYY-MM-DD HH:mm:ss'
      )
      return item
    })
    orders = orders.sort((a, b) => {
      return (
        dayjs(b.insert_date_time).valueOf() -
        dayjs(a.insert_date_time).valueOf()
      )
    })
    return orders
  }

  getDot (data) {
    const allDot = []
    const buyColorConfig = {
      color: 'rgb(255,255,255)',
      backgroundColor: 'rgba(233,30,99,0.5)'
    }
    const sellColorConfig = {
      color: 'rgb(255,255,255)',
      backgroundColor: 'rgba(0,150,136,0.5)'
    }
    for (const i in data) {
      const obj = {}
      let config = {}
      const date = Number(dayjs(data[i].trade_date_time).format('YYYYMMDD'))
      obj.symbol = data[i].instrument_id
      const symbolAndType = new Symbol(data[i].instrument_id).distinguish()
      const type = symbolAndType.type
      let dealTime = data[i].trade_date_time.split(' ')[1]
      dealTime = dealTime.split(':')
      dealTime = Number(dealTime[0] + '' + dealTime[1])
      const time = dealTime
      if (time >= 2100 && time <= 2359 && type === 'future') {
        obj.flag = true
      } else {
        obj.flag = false
      }
      const offset = data[i].offset.includes('OPEN') ? 'O' : 'C'
      const offsetCN = data[i].offset.includes('OPEN') ? '开仓' : '平仓'
      const direction = data[i].direction === 'BUY' ? 'B' : 'S'
      const directionCN = data[i].direction === 'BUY' ? '买入' : '卖出'
      const volume = data[i].volume
      if (direction === 'B') {
        config = buyColorConfig
      } else {
        config = sellColorConfig
      }
      const price = Number.isInteger(data[i].price)
        ? data[i].price
        : data[i].price.toFixed(2)
      obj.date = date
      const TIME = date.toString().slice(4, 8)
      obj.data = {
        Date: date,
        Time: time,
        Title: direction + ' ' + offset + ' ' + price,
        Color: config.color,
        BGColor: config.backgroundColor,
        Price: price,
        Content: TIME + '=>' + directionCN + offsetCN + volume + '手'
      }
      allDot.push(obj)
    }
    return allDot
  }
}
// 五档
export class Full {
  constructor (data) {
    this.data = data
    this.type = data.gateway_name ? 'future' : 'stock'
  }

  distinguish () {
    if (this.type === 'stock') {
      return this.dealStock()
    } else {
      return this.dealFuture()
    }
  }

  dealStock () {
    // const obj = {}
    const res = {
      buy: [],
      sell: []
    }
    const { BuyPrices, BuyVols, SellPrices, SellVols } = this.data
    for (let i = 0; i < 5; i++) {
      const buyObj = {}
      const sellObj = {}
      buyObj.index = i + 1
      buyObj.price = BuyPrices[i]
      buyObj.volume = BuyVols[i]
      sellObj.index = i + 1
      sellObj.price = SellPrices[i]
      sellObj.volume = SellVols[i]
      res.buy.push(buyObj)
      res.sell.unshift(sellObj)
    }
    // const code = this.data.code.match(/[0-9]+$/)[0]
    // obj[code] = res
    return res
  }

  dealFuture () {
    // const obj = {}
    const res = {
      buy: [],
      sell: []
    }
    for (let i = 1; i <= 5; i++) {
      const buyObj = {}
      const sellObj = {}
      buyObj.index = i
      buyObj.price = this.data['bid_price_' + i]
      buyObj.volume = this.data['bid_volume_' + i]
      sellObj.index = i
      sellObj.price = this.data['ask_price_' + i]
      sellObj.volume = this.data['ask_volume_' + i]
      res.buy.push(buyObj)
      res.sell.unshift(sellObj)
    }
    // const code = this.data.symbol.toUpperCase()
    // obj[code] = res
    return res
  }
}
// 订阅账户
export const subAccount = (name) => {
  const sub = {
    topic: 'qifisub',
    room: name
  }
  websocketsend(sub)
}
// 取消订阅账户
export const unSubAccount = (name) => {
  const unSub = {
    topic: 'qifiunsub',
    room: name
  }
  websocketsend(unSub)
}
// 订阅行情
export const subQuotation = name => {
  const sub = {
    topic: 'realtime_sub',
    room: new Subscribe(name).distinguish()
  }
  websocketsend(sub)
}
// 取消订阅行情
export const unSubQuotation = name => {
  const unSub = {
    topic: 'realtime_unsub',
    room: new Subscribe(name).distinguish()
  }
  websocketsend(unSub)
}

export const subFull = name => {
  const subFull = {
    topic: 'full_sub',
    room: new Subscribe(name).distinguish('full')
  }
  websocketsend(subFull)
}

export const unSubFull = name => {
  const unSubFull = {
    topic: 'full_unsub',
    room: new Subscribe(name).distinguish('full')
  }
  websocketsend(unSubFull)
}
