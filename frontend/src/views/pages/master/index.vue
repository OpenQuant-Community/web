<template>
  <d2-container>
    <div class="master" ref="master">
      <div class="left">
        <div class="left-top">
          <qifi-accountlist
            :height="height + 6"
            title="账户概览"
            :data="accountData"
            :btnShow="true"
            @accountInfo="selectAccountInfo"
            @updateStatus="updateStatus"
          ></qifi-accountlist>
        </div>
        <div class="left-bottom">
          <qifi-accountinfo :data="accountInfo"></qifi-accountinfo>
        </div>
      </div>
      <div class="right">
        <div class="right-top">
          <div class="top-left card">
            <qifi-trades
              :height="height"
              :width="width / 2 - 15"
              :data="trades"
              @order-info="orderInfo"
            ></qifi-trades>
          </div>
          <div class="top-right card">
            <qifi-orders
              :height="height"
              :width="width / 2"
              :data="orders"
              @cancelOrder="cancelOrder"
            ></qifi-orders>
          </div>
        </div>
        <div class="right-bottom">
          <div class="card bottom-left">
            <qifi-positions
              :height="height"
              :width="positionWidth"
              :data="positions"
              @order-info="orderInfo"
            ></qifi-positions>
          </div>
          <div class="card bottom-right">
            <qifi-singleboard
              :form="form"
              @placeOrder="placeOrder"
              :full="full"
              :codeList="codeList"
              @changeCode="changeCode"
            ></qifi-singleboard>
          </div>
        </div>
      </div>
    </div>
  </d2-container>
</template>

<script>
import { Subscribe } from "@/components/qifi/libs/tools/matchingSymbol";
import {
  Full,
  subAccount,
  unSubAccount,
  unSubQuotation,
  subQuotation,
  subFull,
  unSubFull
} from "@/components/qifi/libs/js/qifi";
import { mapState, mapMutations } from "vuex";

export default {
  name: "master",
  data() {
    return {
      height: 0,
      width: 0,
      positionWidth: 0,
      accountData: [],
      unSubName: {},
      unSubQuotationCode: "",
      form: {
        acc: "",
        code: "",
        direction: "BUY",
        offset: "OPEN",
        volume: 1,
        price: 0
      },
      unSubFullCode: "",
      defaultFull: {
        ask_price_1: "--",
        ask_price_2: "--",
        ask_price_3: "--",
        ask_price_4: "--",
        ask_price_5: "--",
        ask_volume_1: "--",
        ask_volume_2: "--",
        ask_volume_3: "--",
        ask_volume_4: "--",
        ask_volume_5: "--",
        average_price: "--",
        bid_price_1: "--",
        bid_price_2: "--",
        bid_price_3: "--",
        bid_price_4: "--",
        bid_price_5: "--",
        bid_volume_1: "--",
        bid_volume_2: "--",
        bid_volume_3: "--",
        bid_volume_4: "--",
        bid_volume_5: "--",
        datetime: "--",
        exchange: "--",
        gateway_name: "--",
        high_price: "--",
        last_price: "--",
        last_volume: "--",
        limit_down: "--",
        limit_up: "--",
        local_symbol: "--",
        low_price: "--",
        name: "--",
        open_interest: "--",
        open_price: "--",
        preSettlementPrice: "--",
        pre_close: "--",
        symbol: "--",
        volume: "--"
      }
    };
  },
  computed: {
    ...mapState("d2admin/qifi", [
      "accountInfo",
      "trades",
      "positions",
      "orders",
      "account",
      "lastPrice",
      "full",
      "codeList"
    ])
  },
  mounted() {
    this.init();
  },
  beforeDestroy() {
    this.unSubFullCode && unSubFull(this.unSubFullCode);
    // this.setFull(this.defaultFull)
  },
  methods: {
    ...mapMutations("d2admin/qifi", ["setAccount", "setCode", "setFull"]),
    init() {
      this.monitor();
      this.getConfig();
    },
    monitor() {
      this.$erd.listenTo(this.$refs.master, element => {
        const h = element.offsetHeight;
        const w = element.offsetWidth;
        this.height = (h - 30) / 2;
        this.width = w - 360;
        this.positionWidth = w - 775;
      });
    },
    selectAccountInfo(info) {
      this.unSubName && unSubAccount(this.unSubName);
      this.unSubName = info.name;
      subAccount(this.unSubName);
      this.setAccount(this.unSubName);
      this.form.acc = this.unSubName;
    },
    async getConfig() {
      const { result } = await this.$api.getConfig();
      this.accountData = [];
      for (const i in result) {
        const obj = {};
        obj.name = result[i].account_cookie;
        obj.type = result[i].types;
        obj.running_status = result[i].running_status === "active";
        if (obj.type === "main") {
          this.accountData.unshift(obj);
        } else {
          this.accountData.push(obj);
        }
        if (obj.name === this.account) {
          unSubAccount(obj.name);
        }
      }
      subAccount(this.accountData[0].name);
      this.unSubName = this.accountData[0].name;
      this.setAccount(this.accountData[0].name);
      this.form.acc = this.accountData[0].name;
    },
    orderInfo(form) {
      this.form = form;
      if (form.code.length > 6) return;
      this.unSubQuotationCode && unSubQuotation(this.unSubQuotationCode);
      this.unSubQuotationCode = form.code;
      subQuotation(form.code);
      this.setCode(form.code);
      this.subFullFn(form.code);
    },
    changeCode(code) {
      this.subFullFn(code);
    },
    subFullFn(code) {
      this.unSubFullCode && unSubFull(this.unSubFullCode);
      this.unSubFullCode = code;
      this.getLastFullCodeData(code);
      subFull(code);
    },
    async getLastFullCodeData(symbol) {
      const code = new Subscribe(symbol).distinguish("full");
      const { data } = await this.$api.getFullData({
        codes: [code]
      });
      let fullData = {};
      if (Object.keys(data).length === 0) {
        fullData = this.defaultFull;
      } else {
        fullData = new Full(JSON.parse(Object.values(data)[0])).distinguish();
      }
      this.setFull(fullData);
    },
    async placeOrder(form) {
      const res = await this.$api.order(form);
      this.tips({
        code: res.status,
        message: "下单成功！",
        isTips: true
      });
    },
    async cancelOrder(cancelData) {
      const res = await this.$api.cancelOrder(cancelData);
    },
    async updateStatus(data) {
      const sendData = {
        account_cookie: data.name,
        running_status: data.running_status
      };
      const res = await this.$api.updateStatus(sendData);
      this.tips({
        code: res.result,
        message: res.result === 200 ? "更新成功" : "更新失败",
        isTips: true,
        success: () => {
          this.getConfig();
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.master {
  box-sizing: border-box;
  cursor: pointer;
  display: flex;
  height: 100%;
  .left {
    width: 350px;
    display: flex;
    flex-direction: column;
    margin-right: 3px;
    box-sizing: border-box;
    .left-top {
      flex: 1;
      border: 1px solid #eee;
      border-radius: 5px;
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
      box-sizing: border-box;
      margin-bottom: 2px;
    }
    .left-bottom {
      flex: 1;
      border: 1px solid #eee;
      border-radius: 5px;
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
      box-sizing: border-box;
    }
  }

  .right {
    flex: 1;
    display: flex;
    flex-direction: column;
    .right-top {
      flex: 1;
      margin-bottom: 3px;
      display: flex;
      .top-left {
        margin-right: 3px;
      }
    }
    .right-bottom {
      flex: 1;
      display: flex;
      .bottom-right {
        width: 410px;
        margin-left: 3px;
      }
    }
  }
}
</style>
