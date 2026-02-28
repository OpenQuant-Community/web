<template>
  <div id="minute" ref="minute"></div>
</template>

<script>
import HQChart from 'hqchart'
import 'hqchart/src/jscommon/umychart.resource/css/tools.css'
import 'hqchart/src/jscommon/umychart.resource/font/iconfont.css'
import dayjs from 'dayjs'
import { Symbol } from '../../libs/tools/matchingSymbol'
HQChart.Chart.JSConsole.Chart.Log = () => { }
HQChart.Chart.JSConsole.Complier.Log = () => { }
export default {
  name: 'qifi-trendchart',
  props: {
    width: {
      type: Number,
      default: 800
    },
    height: {
      type: Number,
      default: 400
    },
    symbol: {
      type: String,
      default: ''
    },
    hqSymbol: {
      type: String,
      default: ''
    },
    historyData: {
      type: Object,
      default: () => {
        return {}
      }
    },
    wsData: {
      type: Object,
      default: () => {
        return {}
      }
    },
    dotData: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data () {
    return {
      Cache: '',
      Minute: {
        JSChart: null,
        Option: {
          Symbol: '',
          Type: '分钟走势图', // 创建图形类型
          Windows: [
            { Index: 'MA', Modify: false, Change: false },
            { Index: 'RSI', Modify: false, Change: false }
          ],
          IsAutoUpdate: false, // 是自动更新数据
          DayCount: 1, // 1 最新交易日数据 >1 多日走势图
          IsShowCorssCursorInfo: true, // 是否显示十字光标的刻度信息
          IsShowRightMenu: true, // 是否显示右键菜单
          CorssCursorTouchEnd: true,
          Info: ['大盘异动'],
          MinuteInfo: {
            TextHeight: 22,
            Font: '13px 微软雅黑',
            PointColor: 'rgb(96,125,139)',
            LineColor: 'rgb(96,125,139)'
          },
          MinuteLine: {
            IsDrawAreaPrice: true // 是否画价格面积图
          },
          Border: {
            Left: 1, // 左边间距
            Right: 1, // 右边间距
            Top: 20,
            Bottom: 20
          },
          Frame: [
            { SplitCount: 3, StringFormat: 0 },
            { SplitCount: 2, StringFormat: 0 },
            { SplitCount: 3, StringFormat: 0 }
          ],
          ExtendChart: [{
            Name: 'MinuteTooltip'
          }],
          NetworkFilter: this.networkFilter
        }
      }
    }
  },
  watch: {
    width: function (newWidth) {
      this.OnSize()
    },
    height: function (newHeight) {
      this.OnSize()
    },
    symbol: function (newSymbol, oldSymbol) {
      newSymbol !== oldSymbol && this.recreate()
    },
    wsData: function (newWsData) {
      this.onRecvWSRealtimeData(newWsData)
    },
    dotData: function (newDotData) {
      this.recreate()
    }
  },
  methods: {
    // 设置分时图大小
    OnSize () {
      var minute = this.$refs.minute
      minute.style.width = this.width + 'px'
      minute.style.height = this.height + 'px'
      if (this.Minute.JSChart) this.Minute.JSChart.OnSize()
    },
    // 创建分时图实例
    createMinuteChart () {
      if (this.Minute.JSChart) return
      const { type } = new Symbol(this.symbol).distinguish()
      this.type = type
      this.Minute.Option.Symbol = this.hqSymbol
      this.Minute.JSChart = HQChart.Chart.JSChart.Init(this.$refs.minute)
      this.Minute.JSChart.SetOption(this.Minute.Option)
    },
    // hqchart网络请求
    networkFilter (data, callback) {
      if (data.Name === 'MarketEventInfo::RequestData') {
        this.dot(data, callback)
      }
      if (data.Name === 'MinuteChartContainer::RequestMinuteData') {
        this.requestMinuteData(data, callback)
      }
    },
    // 打点数据
    dot (data, callback) {
      const copyData = this.dotData.slice(0)
      const obj = {}
      for (const i in copyData) {
        if (copyData[i].symbol.toUpperCase() === this.symbol.toUpperCase()) {
          const key = copyData[i].date + copyData[i].symbol
          // eslint-disable-next-line no-prototype-builtins
          if (obj.hasOwnProperty(key)) {
            obj[key].data.push(copyData[i].data)
          } else {
            const data = {
              date: '',
              data: []
            }
            data.date = copyData[i].date
            data.flag = copyData[i].flag
            data.data.push(copyData[i].data)
            obj[key] = data
          }
        }
      }
      const arr = []
      for (const i in obj) {
        arr.push(obj[i])
      }
      if (this.type === 'future') {
        for (const i in arr) {
          const date = arr[i].date
          if (arr[i].flag === true && Number(this.lastDate) !== date) {
            arr[i].date = this.formatDate(arr[i].date)
            for (const j in arr[i].data) {
              arr[i].data[j].Date = arr[i].date
            }
            arr[i].flag = false
          }
        }
      }
      var recvData = {
        event: []
      }
      recvData.event = arr
      callback(recvData)
      data.PreventDefault = true
    },
    requestMinuteData (data, callback) {
      this.Cache = null
      data.PreventDefault = true
      this.recvMinuteData(null, callback)
    },
    // 请求历史数据
    async recvMinuteData (data, callback) {
      if (Object.keys(this.historyData).length === 0) return
      const stockItem = this.historyData
      const lastIndex = stockItem.minute.length - 1
      stockItem.price = stockItem.minute[lastIndex].price
      // stockItem.minute['avprice'] = stockItem.price
      stockItem.name = this.hqSymbol + '-1min'
      stockItem.symbol = this.hqSymbol
      const minute = stockItem.minute
      stockItem.date = this.dealDate(stockItem.date, 'YYMMDD')
      stockItem.time = this.dealDate(stockItem.time, 'HHMMSS')
      for (const i in minute) {
        minute[i].avprice = minute[i].price
        minute[i].time = this.dealDate(minute[i].time, 'HHMM')
      }
      const hqChartData = { code: 0, stock: [stockItem] }
      this.Cache = stockItem
      this.lastDate = stockItem.date
      callback(hqChartData)
    },
    // 实时推送最新的数据
    onRecvWSRealtimeData (data) {
      if (!this.Cache || !this.Cache.minute) return
      const copyAData = JSON.parse(JSON.stringify(this.Cache.minute[0]))
      const runTimeData = Object.assign(copyAData, data)
      runTimeData.time = this.dealDate(runTimeData.datetime, 'HHMM')
      runTimeData.price = runTimeData.close
      runTimeData.avprice = runTimeData.price
      if (this.Cache.minute.length > 0) {
        var lastItem = this.Cache.minute[this.Cache.minute.length - 1]
        if (lastItem.time === runTimeData.time) {
          this.Cache.minute[this.Cache.minute.length - 1] = runTimeData
        } else {
          this.Cache.minute.push(runTimeData)
        }
      } else {
        this.Cache.minute.push(runTimeData)
      }
      const lastIndex = this.Cache.minute.length - 1
      this.Cache.price = this.Cache.minute[lastIndex]
      var hqChartData = { code: 0, stock: [this.Cache] }
      this.Minute.JSChart.JSChartContainer.RecvMinuteData(hqChartData)
    },
    // 将后台返回的时间格式转换成hqchart支持的数据格式
    dealDate (date, type) {
      const time = new Date(date)
      const y = time.getFullYear()
      let m = time.getMonth() + 1
      let d = time.getDate()
      let h = time.getHours()
      let mm = time.getMinutes()
      let s = time.getSeconds()

      if (type === 'YYMMDD') {
        m = m >= 10 ? m : '0' + m
        d = d >= 10 ? d : '0' + d
        return Number('' + y + m + d)
      } else if (type === 'HHMM') {
        mm = mm >= 10 ? mm : '0' + mm
        return Number('' + h + mm)
      } else if (type === 'HHMMSS') {
        h = h >= 10 ? h : '0' + h
        mm = mm >= 10 ? mm : '0' + mm
        s = s >= 10 ? s : '0' + s
        return Number('' + h + mm + s)
      } else if (type === 'YY-MM-DD') {
        m = m >= 10 ? m : '0' + m
        d = d >= 10 ? d : '0' + d
        return `${y}-${m}-${d}`
      }
    },
    formatDate (date) {
      date = date.toString().split('')
      date.splice(4, 0, '-')
      date.splice(7, 0, '-')
      date = date.join('')
      date = Number(dayjs(new Date(date).getTime() + 24 * 60 * 60 * 1000).format('YYYYMMDD'))
      return date
    },
    recreate () {
      if (!this.symbol) return
      if (this.Minute.JSChart) {
        this.Minute.JSChart.StopAutoUpdate()
        this.Minute.JSChart = null
      }
      this.clearDivDOM()
      this.createMinuteChart()
    },
    clearDivDOM () {
      while (this.$refs.minute.hasChildNodes()) {
        this.$refs.minute.removeChild(this.$refs.minute.lastChild)
      }
    }
  }
}
</script>
