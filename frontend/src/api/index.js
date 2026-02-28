import { request } from './service'
import getURL from './url'
const login = (data = {}) => {
  return request({
    url: '/api/auth/login',
    method: 'post',
    data: data
  })
}
const loginbyPhone = (data = {}) => {
  return request({
    url: '/api/auth/login',
    method: 'post',
    data: data
  })
}


const addAccount = (sendData) => {
  return request({
    url: '/accounts?oms_id=' + getURL().omsId,
    method: 'post',
    data: sendData
  })
}

const getConfig = () => {
  return request({
    url: '/config?oms_id=' + getURL().omsId,
    method: 'get'
  })
}
const updateStatus = (data) => {
  return request({
    url: '/config?oms_id=' + getURL().omsId,
    method: 'post',
    data: data
  })
}

const getOrderMap = () => {
  return request({
    url: '/oms?action=query_ordermap&oms_id=' + getURL().omsId,
    method: 'get'
  })
}
const getEvent = () => {
  return request({
    url: '/oms?action=query_event&oms_id=' + getURL().omsId,
    method: 'get'
  })
}
const order = (data) => {
  return request({
    url: '/order?action=sendorder&oms_id=' + getURL().omsId,
    method: 'post',
    data: data
  })
}
const queryOption = (formData) => {
  return request({
    url: '/queryOption?oms_id=' + getURL().omsId,
    method: 'post',
    data: formData
  })
}
const getdailyOptionQuery = () => {
  return request({
    url: '/queryOption?oms_id=' + getURL().omsId,
    method: 'get',
  })
}
const sendOptionOrder = (params) => {
  return request({
    url: '/user?action=send_order&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: params
  })
}
const sendOptionExecise = (params) => {
  return request({
    url: '/user?action=exercise_order&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: params
  })
}
const queryUserOptionPos = (params) => {
  return request({
    url: '/user?action=query_position&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
    data: params
  })
}
const getDailyUserOrder = () => {
  return request({
    url: '/user?action=querydailyorder&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}
const getHisUserOrder = () => {
  return request({
    url: '/user?action=queryhistoryorder&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}
const getHisUserExercise = () => {
  return request({
    url: '/user?action=queryhistoryexercise&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}
const getDailyUserMoney = () => {
  return request({
    url: '/user?action=query_money&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}
const getDailyAllOrder = () => {
  return request({
    url: '/user?action=query_order&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })

}
const getDailyAllExerciseOrder = () => {
  return request({
    url: '/user?action=query_exercise_order&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })

}

const makeDeal = (data) => {
  return request({
    url: '/user?action=make_deal&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}
const makeremakeDeal = (data) => {
  return request({
    url: '/user?action=make_remakedeal&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}

const deposit = (data) => {
  return request({
    url: '/user?action=user_deposit&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}
const depositTemp = (data) => {
  return request({
    url: '/user?action=user_maketemp&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}
const withdraw = (data) => {
  return request({
    url: '/user?action=user_withdraw&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}
const getdailyOptionBid = () => {
  return request({
    url: '/user?action=query_bid&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}
const getdailyOptionAsk = () => {
  return request({
    url: '/user?action=query_ask&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}

const sendOptionAsk = (data) => {
  return request({
    url: '/user?action=send_bid&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}

const deleteOptionAsk = (data) => {
  return request({
    url: '/user?action=delete_ask&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}
const deleteOptionAskMulti = (data) => {
  return request({
    url: '/user?action=delete_asks&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}
const askCancelOrder = (data) => {
  return request({
    url: '/user?action=askcancel_order&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}

const cancelOrder = (data) => {
  return request({
    url: '/user?action=cancel_order&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}
const denyCancelOrder = (data) => {
  return request({
    url: '/user?action=denycancel_order&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}

const getTrades = () => {
  return request({
    url: '/mommanager?query=trade&key=portfolio&value=' + getURL().omsId,
    method: 'get'
  })
}

const getOrders = () => {
  return request({
    url: '/mommanager?query=orders&key=portfolio&value=' + getURL().omsId,
    method: 'get'
  })
}
const getPositions = () => {
  return request({
    url: '/mommanager?query=positions&key=portfolio&value=' + getURL().omsId,
    method: 'get'
  })
}
const getSpeorder = (params) => {
  return request({
    url: 'http://quantaxis.tech:9292/querycode',
    method: 'get',
    params: params
  })
}


const getCodeList = () => {
  return request({
    url: '/codelist',
    method: 'get',
  })
}
const getFullData = (params) => {
  return request({
    url: getURL().fullURL + '/qaaccount/get_last_full_code',
    method: 'post',
    data: params
  })
}
const addUser = (data) => {
  return request({
    url: '/user?action=add_user&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}



const editUser = (data) => {
  return request({
    url: '/user?action=edit_user&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}

const getUsers = () => {
  return request({
    url: '/user?action=get_users&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}

const deleteUser = (data) => {
  return request({
    url: '/user?action=get_users&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}

const query_money_event = (data) => {
  return request({
    url: '/user?action=query_moneyevent&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',

  })
}
const uploadFile = (data) => {
  // 创建 FormData 对象来发送文件

  return request({
    url: '/api/upload?username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data,
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    timeout: 90000,
  })
}

const getUserFiles = (userId) => {
  return request({
    url: '/api/files/getfile?username=' + getURL().username + '&password=' + getURL().password + '&userid=' + userId,
    method: 'get'
  })
}
const downloadFile = (fileId) => {
  return request({
    url: '/api/file/download?fileId=' + fileId + '&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
    responseType: 'blob', // 重要：指定响应类型为 blob
    timeout: 90000,
  })
}
const deleteFile = (fileId) => {
  return request({
    url: '/api/file/delete?fileId=' + fileId + '&username=' + getURL().username + '&password=' + getURL().password,
    method: 'delete'
  })
}
const downloadFileHelper = async (fileId, filename) => {
  try {
    const response = await downloadFile(fileId)
    const blob = new Blob([response.data])
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('文件下载失败:', error)
    throw error
  }
}
const exchangeCurrency = (data) => {
  return request({
    url: '/user?action=exchange_currency&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}

const exerciseOption = (data) => {
  return request({
    url: '/user?action=make_exercise&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data: data
  })
}

const getUserMessage = () => {
  return request({
    url: '/user?action=query_user&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get'
  })
}

// 更新用户信息
const updateUserInfo = (data) => {
  return request({
    url: '/user?action=edit_user&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data
  })
}

// 修改密码
const updatePassword = (data) => {
  return request({
    url: '/user?action=change_password&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data
  })
}
const updateUserPassword = (data) => {
  return request({
    url: '/user?action=change_userpassword&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data
  })
}
const queryUserMoney = (user) => {
  return request({
    url: '/user?action=query_usermoney&username=' + getURL().username + '&password=' + getURL().password + '&user=' + user,
    method: 'get',
  })
}

const queryFx = () => {
  return request({
    url: '/user?action=query_fx&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}

const queryFxCNY = () => {
  return request({
    url: '/user?action=query_fxcny&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}

const queryFxRaw = () => {
  return request({
    url: '/user?action=query_rawfx&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}

const queryFxCNYRaw = () => {
  return request({
    url: '/user?action=query_rawfxcny&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}
const queryFxShift = () => {
  return request({
    url: '/user?action=query_fx_shift&username=' + getURL().username + '&password=' + getURL().password,
    method: 'get',
  })
}

const saveFxShift = (data) => {
  return request({
    url: '/user?action=save_fx_shift&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data
  })
}

const adjustOpenPrice = (data) => {
  return request({
    url: '/user?action=adjust_openprice&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data
  })
}
const adjustExpireDate = (data) => {
  return request({
    url: '/user?action=adjust_expire_date&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data
  })
}

const submitUserOrder = (data) => {
  return request({
    url: '/user?action=submit_userorder&username=' + getURL().username + '&password=' + getURL().password,
    method: 'post',
    data
  })
}

// ========== 開源量化基金會 API ==========
// 基金會賬戶查詢 (QIFI)
const getQifiAccounts = () => {
  return request({ url: '/api/accounts', method: 'get' })
}
const getQifiAccountDetail = (id) => {
  return request({ url: '/api/accounts/' + id, method: 'get' })
}
const getQifiPositions = (id) => {
  return request({ url: '/api/positions/' + id, method: 'get' })
}
const getQifiOrders = (id) => {
  return request({ url: '/api/orders/' + id, method: 'get' })
}
const getQifiTrades = (id) => {
  return request({ url: '/api/trades/' + id, method: 'get' })
}

// 新聞管理
const getNewsList = () => {
  return request({ url: '/api/news', method: 'get' })
}
const createNews = (data) => {
  return request({ url: '/api/news', method: 'post', data })
}
const updateNews = (id, data) => {
  return request({ url: '/api/news/' + id, method: 'put', data })
}
const deleteNews = (id) => {
  return request({ url: '/api/news/' + id, method: 'delete' })
}

// 開源項目
const getProjectList = () => {
  return request({ url: '/api/projects', method: 'get' })
}

// 團隊成員
const getTeamList = () => {
  return request({ url: '/api/team', method: 'get' })
}

// 聯繫表單
const postContact = (data) => {
  return request({ url: '/api/contact', method: 'post', data })
}

export default {
  login,
  loginbyPhone,
  addAccount,
  getConfig,
  getOrderMap,
  order,
  cancelOrder,
  getEvent,
  getTrades,
  getOrders,
  getPositions,
  updateStatus,
  getCodeList,
  getFullData,
  getSpeorder,
  queryOption,
  getdailyOptionQuery,
  askCancelOrder,
  sendOptionOrder,
  sendOptionExecise,
  getDailyUserOrder,
  getHisUserOrder,
  getHisUserExercise,
  getDailyAllExerciseOrder,
  getDailyAllOrder,
  queryUserOptionPos,
  getDailyUserMoney,
  getdailyOptionBid,
  getdailyOptionAsk,
  deleteOptionAsk,
  sendOptionAsk,
  makeDeal,
  makeremakeDeal,
  deposit,
  depositTemp,
  denyCancelOrder,
  withdraw,
  addUser,
  editUser,
  getUsers,
  deleteUser,
  query_money_event,
  uploadFile,
  getUserFiles,
  deleteFile,
  downloadFileHelper,
  downloadFile,
  exchangeCurrency,
  exerciseOption,
  getUserMessage,
  updateUserInfo,
  updatePassword,
  updateUserPassword,
  queryUserMoney,
  queryFx,
  queryFxCNY,
  queryFxRaw,
  queryFxCNYRaw,
  queryFxShift,
  saveFxShift,
  adjustOpenPrice,
  adjustExpireDate,
  submitUserOrder,
  deleteOptionAskMulti,
  // 開源量化基金會
  getQifiAccounts,
  getQifiAccountDetail,
  getQifiPositions,
  getQifiOrders,
  getQifiTrades,
  getNewsList,
  createNews,
  updateNews,
  deleteNews,
  getProjectList,
  getTeamList,
  postContact
}
