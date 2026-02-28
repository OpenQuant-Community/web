<template>
  <div class="singleBoard">
    <el-form label-position="right" label-width="40px" :model="form">
      <el-form-item label="账户">
        <el-input v-model="form.acc" disabled></el-input>
      </el-form-item>

      <div class="info">
        <div class="left">
          <el-form-item label="合约">
            <el-select
              v-model="form.code"
              filterable
              placeholder="请选择"
              @change="change"
            >
              <el-option
                v-for="item in codeList"
                :key="item.label"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="买卖">
            <el-radio-group v-model="form.direction" size="mini">
              <el-radio label="BUY" border>买</el-radio>
              <el-radio label="SELL" border>卖</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="开平">
            <el-radio-group v-model="form.offset" size="mini">
              <el-radio label="OPEN" border>开</el-radio>
              <el-radio label="CLOSE" border>平</el-radio>
              <el-radio label="CLOSETODAY" border>平今</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="手数" style="width: 255px">
            <el-input
              v-model.number="form.volume"
              oninput="value=value.replace(/[^\d]/g,'')"
            ></el-input>
          </el-form-item>
          <el-form-item label="价格" style="width: 255px">
            <el-input
              v-model="form.price"
              oninput="value=value.replace(/[^\d.]/g,'')"
            ></el-input>
          </el-form-item>
        </div>
        <div class="right">
          <div class="sell">
            <p
              v-for="(item, index) in full.sell"
              :key="index"
              @click="setPrice(item.price)"
            >
              <span>卖{{ item.index }}</span>
              <span>{{ item.price | toFixed }}</span>
              <span>{{ item.volume }}</span>
            </p>
          </div>
          <div class="buy">
            <p
              v-for="(item, index) in full.buy"
              :key="index"
              @click="setPrice(item.price)"
            >
              <span>买{{ item.index }}</span>
              <span>{{ item.price | toFixed }}</span>
              <span>{{ item.volume }}</span>
            </p>
          </div>
        </div>
      </div>
      <el-form-item style="margin-bottom: 0">
        <el-button type="primary" @click="submit" class="subBtn"
          >下单</el-button
        >
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { Exchange } from '../../libs/tools/matchingSymbol'
export default {
  name: 'qifi-singleboard',
  props: {
    form: {
      type: Object,
      default: () => {
        return {
          acc: '',
          code: 'SR105',
          direction: 'BUY',
          offset: 'OPEN',
          volume: 1,
          price: 0
        }
      }
    },
    full: {
      type: Object
    },
    codeList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  filters: {
    toFixed (val) {
      return typeof val === 'number' ? (Number.isInteger(val) ? val : val.toFixed(2)) : val
    }
  },
  data () {
    return {
      dialogVisible: false,
      options: [],
      fullData: {
        buy: [],
        sell: []
      }
    }
  },
  methods: {
    submit () {
      this.form.exchange_id = new Exchange(this.form.code).getExchange().exchange
      this.$emit('placeOrder', this.form)
    },
    getPrice (price) {
      this.form.price = Number(price)
    },
    change (code) {
      this.$emit('changeCode', code)
    },
    setPrice (price) {
      price = typeof price === 'number' ? (Number.isInteger(price) ? price : price.toFixed(2)) : price
      this.form.price = price
    }
  }
}
</script>

<style lang="scss">
.singleBoard {
  width: 100%;
  height: 100%;
  min-width: 400px;
  min-height: 400px;
  padding: 20px 10px 5px;
  border: 1px dashed #ccc;
  border-radius: 10px;
  box-sizing: border-box;
  .el-form-item {
    margin-bottom: 15px;
  }
  .el-select {
    width: 100%;
  }
  .el-radio {
    margin-right: 0;
  }
  .subBtn {
    &.el-button {
      width: 100%;
    }
  }
  .info {
    display: flex;
    justify-content: space-between;
    .left {
      width: 255px;
      margin-right: 5px;
    }
    .right {
      height: 260px;
      flex: 1;
      display: flex;
      flex-direction: column;
      border: 1px solid #dcdfe6;
      border-radius: 5px;
      color: #666;
      font-size: 12px;
      .sell,
      .buy {
        flex: 1;
        display: flex;
        flex-direction: column;
        cursor: pointer;
        p {
          flex: 1;
          display: flex;
          padding: 0 10px;
          justify-content: space-between;
          &:hover {
            background-color: #eee;
          }
          span {
            width: 33.33%;
            display: flex;
            align-items: center;
            &:nth-child(2) {
              justify-content: center;
            }
            &:last-child {
              justify-content: flex-end;
            }
          }
        }
      }
      .buy {
        border-top: 1px solid #dcdfe6;
      }
    }
  }
}
</style>
