export default {
  namespaced: true,
  state: {
    account: '',
    accountInfo: {},
    trades: [],
    positions: [],
    orders: [],
    lastPrice: 0,
    code: '',
    full: {
      sell: [{
        index: 5,
        price: '--',
        volume: '--'
      }, {
        index: 4,
        price: '--',
        volume: '--'
      }, {
        index: 3,
        price: '--',
        volume: '--'
      }, {
        index: 2,
        price: '--',
        volume: '--'
      }, {
        index: 1,
        price: '--',
        volume: '--'
      }],
      buy: [{
        index: 1,
        price: '--',
        volume: '--'
      }, {
        index: 2,
        price: '--',
        volume: '--'
      }, {
        index: 3,
        price: '--',
        volume: '--'
      }, {
        index: 4,
        price: '--',
        volume: '--'
      }, {
        index: 5,
        price: '--',
        volume: '--'
      }]
    },
    codeList: []
  },
  mutations: {
    setAccount (state, val) {
      state.account = val
    },
    setAccountInfo (state, val) {
      state.accountInfo = val
    },
    setTrades (state, val) {
      state.trades = val
    },
    setPositions (state, val) {
      state.positions = val
    },
    setOrders (state, val) {
      state.orders = val
    },
    setLastPrice (state, val) {
      state.lastPrice = val
    },
    setCode (state, val) {
      state.code = val
    },
    setFull (state, val) {
      state.full = val
    },
    setCodeList (state, val) {
      state.codeList = val
    }
  }
}
