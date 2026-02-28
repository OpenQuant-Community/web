<template>
  <d2-container>
    <div class="settings-page">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="个人信息" name="profile">
          <el-form
            ref="profileForm"
            :model="profileForm"
            :rules="profileRules"
            label-width="100px"
            class="settings-form"
          >
            <el-form-item label="用户名">
              <el-input v-model="profileForm.username" disabled></el-input>
            </el-form-item>

            <el-form-item label="用户ID">
              <el-input v-model="profileForm.user_id" disabled></el-input>
            </el-form-item>

            <el-form-item label="手机号码" prop="phone">
              <el-input v-model="profileForm.phone" placeholder="请输入手机号码"></el-input>
            </el-form-item>

            <el-form-item label="邮箱地址" prop="email">
              <el-input v-model="profileForm.email" placeholder="请输入邮箱地址"></el-input>
            </el-form-item>

            <!-- <el-form-item label="微信ID" prop="wechat_id">
              <el-input 
                v-model="profileForm.wechat_id" 
                placeholder="请输入微信ID"
              ></el-input>
            </el-form-item>-->

            <el-form-item label="昵称" prop="wechat_name">
              <el-input v-model="profileForm.wechat_name" placeholder="请输入昵称"></el-input>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="updateProfile">保存修改</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="修改密码" name="password">
          <el-form
            ref="passwordForm"
            :model="passwordForm"
            :rules="passwordRules"
            label-width="100px"
            class="settings-form"
          >
            <!-- <el-form-item label="当前密码" prop="currentPassword">
              <el-input
                v-model="passwordForm.currentPassword"
                type="password"
                show-password
                placeholder="请输入当前密码"
              ></el-input>
            </el-form-item>-->

            <el-form-item label="新密码" prop="newPassword">
              <el-input
                v-model="passwordForm.newPassword"
                type="password"
                show-password
                placeholder="请输入新密码"
              ></el-input>
            </el-form-item>

            <el-form-item label="确认新密码" prop="confirmPassword">
              <el-input
                v-model="passwordForm.confirmPassword"
                type="password"
                show-password
                placeholder="请再次输入新密码"
              ></el-input>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="updatePassword">修改密码</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>
  </d2-container>
</template>

<script>
import { mapState, mapActions } from "vuex";
export default {
  name: "Settings",
  data() {
    // 密码确认验证
    const validateConfirmPassword = (rule, value, callback) => {
      if (value !== this.passwordForm.newPassword) {
        callback(new Error("两次输入的密码不一致"));
      } else {
        callback();
      }
    };

    return {
      activeTab: "profile",
      // 个人信息表单
      profileForm: {
        username: "",
        user_id: "",
        phone: "",
        email: "",
        wechat_id: "",
        wechat_name: "",
        role: "",
        account_cookie: ""
      },
      // 密码修改表单
      passwordForm: {
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      },
      // 个人信息验证规则
      profileRules: {
        phone: [
          {
            pattern: /^1[3-9]\d{9}$/,
            message: "请输入正确的手机号码",
            trigger: "blur"
          }
        ],
        email: [
          { type: "email", message: "请输入正确的邮箱地址", trigger: "blur" }
        ],
        // wechat_id: [
        //   { max: 50, message: '微信ID长度不能超过50个字符', trigger: 'blur' }
        // ],
        wechat_name: [
          { max: 50, message: "微信昵称长度不能超过50个字符", trigger: "blur" }
        ]
      },
      // 密码修改验证规则
      passwordRules: {
        // currentPassword: [
        //   { required: true, message: '请输入当前密码', trigger: 'blur' },
        //   { min: 6, message: '密码长度不能小于6个字符', trigger: 'blur' }
        // ],
        newPassword: [
          { required: true, message: "请输入新密码", trigger: "blur" },
          { min: 6, message: "密码长度不能小于6个字符", trigger: "blur" }
        ],
        confirmPassword: [
          { required: true, message: "请确认新密码", trigger: "blur" },
          { validator: validateConfirmPassword, trigger: "blur" }
        ]
      }
    };
  },
  created() {
    this.fetchUserInfo();
  },
  methods: {
    ...mapActions("d2admin/account", ["logout"]),
    /**
     * @description 登出
     */
    logOff() {
      this.logout({
        confirm: true
      });
    },
    // 获取用户信息
    async fetchUserInfo() {
      try {
        const { result } = await this.$api.getUserMessage();
        console.log(result);
        this.profileForm = { ...result };
      } catch (error) {
        console.log(error);
        this.$message.error("获取用户信息失败", error);
      }
    },

    // 更新个人信息
    async updateProfile() {
      try {
        await this.$refs.profileForm.validate();

        await this.$api.updateUserInfo({
          phone: this.profileForm.phone,
          email: this.profileForm.email,
          wechat_name: this.profileForm.wechat_name
        });

        this.$message.success("个人信息更新成功");
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("更新失败：" + error.message);
        }
      }
    },

    // 修改密码
    async updatePassword() {
      try {
        await this.$refs.passwordForm.validate();

        await this.$api.updatePassword({
          password: this.passwordForm.newPassword
        });

        this.$message.success("密码修改成功，请重新登录");

        // 清空表单
        this.$refs.passwordForm.resetFields();

        // 可选：退出登录
        this.logout({
          confirm: true
        });
        this.$router.push("/login");
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("密码修改失败：" + error.message);
        }
      }
    }
  }
};
</script>

<style scoped>
.settings-page {
  padding: 20px;
  background-color: #fff;
  border-radius: 4px;
}

.settings-form {
  max-width: 500px;
  margin: 20px auto;
}

:deep(.el-input) {
  width: 100%;
}

:deep(.el-tabs__header) {
  margin-bottom: 30px;
}

:deep(.el-form-item:last-child) {
  margin-bottom: 0;
}

/* 禁用状态的输入框样式 */
:deep(.el-input.is-disabled .el-input__inner) {
  color: #606266;
  background-color: #f5f7fa;
}
</style>