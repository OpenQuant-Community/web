import future from './futurecode'
import symbol from './symbol'
export class Symbol {
  constructor (symbol) {
    this.regNumber = /[0-9]+$/
    this.symbol = symbol
  }

  distinguish () {
    const number = this.symbol.match(this.regNumber)[0]
    if (number.length === 6) {
      return this.dealStock()
    } else {
      return this.dealFuture()
    }
  }

  dealStock (symbol) {
    const number = this.symbol.match(this.regNumber)[0]
    let flag = '.sz'
    if (number[0] === '6') {
      flag = '.sh'
    }
    return {
      number: number,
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
      symbol: symbol,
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
    const str = symbol[flag]
    return str + '_' + this.symbol + '$*$1min'
  }
}
