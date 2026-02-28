import future from './futurecode'
import symbol from './symbol'
export class Symbol {
  constructor (symbol) {
    this.regNumber = /[0-9]+$/
    this.symbol = symbol
  }

  distinguish (type) {
    if (this.symbol.length > 6 && this.symbol.includes('&')) {
      return this.dealInterestArbitrage()
    } else if (this.symbol.length > 6 && !this.symbol.includes('&')) {
      return this.dealOptions()
    } else {
      const number = this.symbol.match(this.regNumber)[0]
      if (number.length === 6) {
        if (type === 'full') {
          return this.dealStockFull()
        } else {
          return this.dealStock()
        }
      } else {
        if (type === 'full') {
          return this.dealFutureFull()
        } else {
          return this.dealFuture()
        }
      }
    }
  }

  dealStock () {
    const number = this.symbol.match(this.regNumber)[0]
    let flag = '.sz'
    if (number[0] === '6') {
      flag = '.sh'
    }
    return {
      code: number,
      symbol: number + flag,
      type: 'stock'
    }
  }

  dealFuture () {
    const number = this.symbol.match(this.regNumber)[0]
    let flag = this.symbol.replace(number, '')
    flag = flag.toUpperCase()
    const suffix = future[flag].exchange
    const symbol = this.symbol + '.' + suffix
    return {
      code: this.symbol,
      symbol: symbol,
      type: 'future'
    }
  }

  dealOptions () {
    const reg = /[a-zA-Z]+[0-9]+/ig
    const originSymbol = this.symbol.match(reg)[0]
    const number = originSymbol.match(this.regNumber)[0]
    let flag = originSymbol.replace(number, '')
    flag = flag.toUpperCase()
    const suffix = future[flag].exchange
    const symbol = originSymbol + '.' + suffix
    return {
      code: originSymbol,
      symbol: symbol,
      type: 'future'
    }
  }

  dealInterestArbitrage () {
    return {
      code: this.symbol,
      symbol: this.symbol + '.DCE',
      type: 'future'
    }
  }
}

export class Subscribe extends Symbol {
  dealStock () {
    const number = this.symbol.match(this.regNumber)[0]
    const str = symbol[number.toString()[0]]
    return str + '_' + number + '$*$1min'
  }

  dealFuture () {
    const number = this.symbol.match(this.regNumber)[0]
    const flag = this.symbol.replace(number, '')
    const str = symbol[flag.toUpperCase()]
    return str + '_' + this.symbol + '$*$1min'
  }

  dealStockFull () {
    const number = this.symbol.match(this.regNumber)[0]
    const str = symbol[number.toString()[0]]
    return str + '_' + number + '$*$full'
  }

  dealFutureFull () {
    const number = this.symbol.match(this.regNumber)[0]
    const flag = this.symbol.replace(number, '')
    const str = symbol[flag.toUpperCase()]
    return str + '_' + this.symbol + '$*$full'
  }
}

export class Exchange {
  constructor (symbol) {
    this.regNumber = /[0-9]+$/
    this.symbol = symbol
  }

  getExchange() {
    const number = this.symbol.match(this.regNumber)[0]
    const preCode = this.symbol.replace(number, '').toUpperCase()
    const exchange = symbol[preCode].split('_')[1]
    return {
      symbol: symbol,
      exchange: exchange
    }
  }
}
