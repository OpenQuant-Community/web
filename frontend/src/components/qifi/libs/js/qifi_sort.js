import dayjs from 'dayjs'
export const qifi_sort = (data, key, mode) => {
  const result = JSON.parse(JSON.stringify(data))
  if (mode === 'asc') {
    result.sort((a, b) => {
      if (key === 'instrument_id') {
        return (a.instrument_id + '').localeCompare(b.instrument_id + '')
      } else if (key === 'trade_date_time' || key === 'insert_date_time') {
        return dayjs(a[key]).valueOf() - dayjs(b[key]).valueOf()
      }
      return a[key] - b[key]
    })
  } else if (mode === 'desc') {
    result.sort((a, b) => {
      if (key === 'instrument_id') {
        return (b.instrument_id + '').localeCompare(a.instrument_id + '')
      } else if (key === 'trade_date_time' || key === 'insert_date_time') {
        return dayjs(b[key]).valueOf() - dayjs(a[key]).valueOf()
      }
      return b[key] - a[key]
    })
  }
  return result
}
