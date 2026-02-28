const getURL = () => {
  const URL = JSON.parse(localStorage.getItem('url'))
  const baseURL = (URL && URL.baseURL) ? URL.baseURL : 'http://localhost:3005'
  const wsURL = (URL && URL.wsURL) ? URL.wsURL : 'ws://localhost:3005/ws/'
  const omsId = (URL && URL.omsId) ? URL.omsId : 'qaoms_real'
  const fullURL = URL && URL.fullURL ? URL.fullURL : 'http://localhost:3005'
  const username = URL && URL.username ? URL.username : 'test1'
  const password = URL && URL.password ? URL.password : 'test1'
  return {
    baseURL,
    wsURL,
    omsId,
    fullURL,
    username,
    password
  }
}
export default getURL
