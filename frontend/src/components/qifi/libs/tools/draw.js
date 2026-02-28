import svg from './svgConfig'
export default class Draw {
  constructor (data) {
    this.data = data
    this.type = data.type
  }
  judge () {
    switch (this.type) {
      case 'dot':
        return this.drawDot()
      case 'text':
        return this.drawText()
      case 'line':
        return this.drawLine()
      case 'polygon':
        return this.drawPolygon()
    }
  }
  drawDot () {
    let data = this.data.data
    for (let i in data) {
      data[i].Symbol = svg[data[i].Symbol]
    }
    let svgIcon = {
      name: 'MULTI_SVGICON',
      type: 1,
      Draw: {
        DrawType: 'MULTI_SVGICON',
        DrawData: {
          Family: 'qa',
          Icon: data
        }
      }
    }
    return svgIcon
  }
  drawText () {
    let text = {
      name: 'MULTI_TEXT',
      type: 1,
      Draw: {
        DrawType: 'MULTI_TEXT',
        DrawData: this.data.data
      }
    }
    return text
  }
  drawLine () {
    let line = {
      name: 'MULTI_LINE',
      type: 1,
      Draw: {
        DrawType: 'MULTI_LINE',
        DrawData: []
      }
    }
    for (let i in this.data.data) {
      // let point = {
      //   Color: 'rgb(255,0,0)',
      //   BGColor: 'rgba(0,0,0,1)',
      //   Point: this.data.data[i]
      // }
      line.Draw.DrawData.push(this.data.data[i])
    }
    return line
  }
  drawPolygon () {
    let data = this.data.data
    for (let i in data) {
      data[i]['Point'] = [...data[i]['Point'], data[i]['Point'][0]]
    }
    let polygon = {
      name: 'MULTI_LINE',
      type: 1,
      Draw: {
        DrawType: 'MULTI_LINE',
        DrawData: []
      }
    }
    for (let i in data) {
      polygon.Draw.DrawData.push(data[i])
    }
    return polygon
  }
}
