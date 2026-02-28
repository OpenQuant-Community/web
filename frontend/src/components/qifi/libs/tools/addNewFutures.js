// Time: 交易时间段索引ID
// 0=9:00-10:15,10:30-11:30,13:30-15:00
// 1=9:15-11:30,13:00-15:15
// 2=9:30-11:30,13:00-15:00
// 3=21:00-23:30,9:00-10:15,10:30-11:30,13:30-15:00
// 4=21:00-1:00,9:00-10:15,10:30-11:30,13:30-15:00
// 5=21:00-2:30,9:00-10:15,10:30-11:30,13:30-15:00
// 6=21:00-23:00,9:00-10:15,10:30-11:30,13:30-15:00
import HQChart from 'hqchart'
const addFutureList = [
  {
    Suffix: '.CZC',
    Symbol: 'CY',
    Time: 3,
    Decimal: 0,
    Name: '棉纱'
  }
]

class NewFutures {
  constructor () {
    this.chinaFutrues = HQChart.Chart.JSChart.GetChinaFuturesTimeData()
  }
  addNewFutures (future) {
    // future= { Suffix:后缀, Symbol:品种代码, Time:交易时间段, Decimal:小数位数, Name:名字 }
    this.chinaFutrues.AddNewFutures(future)
  }
}

const f = new NewFutures()

addFutureList.forEach(item => {
  f.addNewFutures(item)
})
