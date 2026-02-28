import store from '@/store'
import { Qifi, Full } from './qifi'
let websock = null

function initWebSocket (url) { // 初始化weosocket
  if (websock) return
  websock = new WebSocket(url)
  websock.onmessage = websocketonmessage
  websock.onopen = websocketonopen
  websock.onerror = websocketonerror
  websock.onclose = websocketclose
}

function websocketonopen () { // 连接建立之后执行send方法发送数据
  const actions = { topic: 'auth', key: '000000000' }
  websocketsend(actions)
}

function websocketonerror () { // 连接建立失败重连
  initWebSocket()
}

function websocketonmessage (e) { // 数据接收
  const data = JSON.parse(e.data)
  if (data.code === 404) {
    return
  }
  if (data.topic === 'qifi_pub') {
    const type = Object.prototype.toString.call(data.data)
    if (type === '[object Array]' && data.data.length === 0) return
    const qifi = new Qifi(data)
    const accountInfo = qifi.getAccountInfo()
    // const dotId = store.state.d2admin.qifi.dotId
    const trades = qifi.getTrades()
    const positios = qifi.getPositions()
    const orders = qifi.getOrders()
    // const dot = qifi.getDot(trades)
    store.commit('d2admin/qifi/setAccountInfo', accountInfo)
    store.commit('d2admin/qifi/setTrades', trades)
    store.commit('d2admin/qifi/setPositions', positios)
    store.commit('d2admin/qifi/setOrders', orders)
    // console.log('dotId=>' + dotId, 'trades=>' + trades[0]['trade_id'])
    // const tradesId = trades.length !== 0 ? trades[0]['trade_id'] : ''
    // dotId !== tradesId && store.commit('d2admin/qifi/setDot', dot)
  }
  if (data.topic === 'realtime_full_pub') {
    const res = new Full(data.data).distinguish()
    store.commit('d2admin/qifi/setFull', res)
  }
}

function websocketsend (data) { // 数据发送
  websock.send(JSON.stringify(data))
}

function websocketclose (e, flag) { // 关闭
  // const wsURL = getURL().wsURL
  // if (!flag) initWebSocket(wsURL)
  // console.log(flag ? '断开连接' : '断开重连中...')
}

export {
  initWebSocket,
  websocketsend,
  websocketclose
}
