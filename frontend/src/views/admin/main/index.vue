<template>
  <d2-container>
    <div class="user-management">
      <el-card class="box-card">
        <div slot="header" class="clearfix">
          <span>用户管理</span>
        </div>

        <!-- 搜索区域 -->
        <div class="search-area">
          <el-form :inline="true" :model="searchForm" class="demo-form-inline">
            <el-form-item label="用户名">
              <el-input v-model="searchForm.username" placeholder="请输入用户名"></el-input>
            </el-form-item>
            <el-form-item label="用户ID">
              <el-input v-model="searchForm.user_id" placeholder="请输入用户ID"></el-input>
            </el-form-item>
            <el-form-item label="角色">
              <el-select v-model="searchForm.role" placeholder="请选择角色" clearable>
                <el-option label="全部" value></el-option>
                <el-option label="客户" value="customer"></el-option>
                <el-option label="管理员" value="admin"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="onSearch">搜索</el-button>
              <el-button @click="onReset">重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 新增用户按钮 -->
        <el-button type="primary" @click="showAddUserDialog">新增用户</el-button>

        <!-- 用户列表 -->
        <el-table :data="paginatedUsers" style="width: 100%" border v-loading="loading">
          <el-table-column prop="username" label="用户名" width="120"></el-table-column>
          <el-table-column prop="phone" label="电话" width="120"></el-table-column>
          <el-table-column prop="email" label="邮箱" width="180"></el-table-column>
          <el-table-column prop="role" label="角色" width="100">
            <template slot-scope="scope">{{ scope.row.role === 'customer' ? '客户' : '管理员' }}</template>
          </el-table-column>
          <el-table-column prop="wechat_id" label="微信ID" width="120"></el-table-column>
          <el-table-column prop="wechat_name" label="微信名" width="120"></el-table-column>
          <el-table-column label="操作" width="300" fixed="right">
            <template slot-scope="scope">
              <el-button type="text" size="small" @click="handleResetPassword(scope.row)">重置密码</el-button>
              <el-button type="text" size="small" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button type="text" size="small" @click="handleDelete(scope.row)">删除</el-button>
              <el-button type="text" size="small" @click="handleUserFiles(scope.row)">用户文件</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页器 -->
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalUsers"
        ></el-pagination>

        <!-- 新增用户对话框 -->
        <el-dialog title="新增用户" :visible.sync="addUserDialogVisible" width="30%">
          <el-form :model="addUserForm" label-width="80px" :rules="userFormRules" ref="addUserForm">
            <el-form-item label="用户名" prop="username">
              <el-input v-model="addUserForm.username"></el-input>
            </el-form-item>
            <el-form-item label="密码" prop="password">
              <el-input v-model="addUserForm.password" type="password" show-password></el-input>
            </el-form-item>
          </el-form>
          <span slot="footer" class="dialog-footer">
            <el-button @click="addUserDialogVisible = false">取 消</el-button>
            <el-button type="primary" @click="confirmAddUser">确 定</el-button>
          </span>
        </el-dialog>

        <!-- 编辑用户对话框 -->
        <el-dialog title="编辑用户" :visible.sync="editUserDialogVisible" width="30%">
          <el-form
            :model="editUserForm"
            label-width="100px"
            :rules="userFormRules"
            ref="editUserForm"
          >
            <el-form-item label="用户名">
              <el-input v-model="editUserForm.username" disabled></el-input>
            </el-form-item>
            <el-form-item label="英文名">
              <el-input v-model="editUserForm.eng_name"></el-input>
            </el-form-item>
            <el-form-item label="电话" prop="phone">
              <el-input v-model="editUserForm.phone"></el-input>
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="editUserForm.email"></el-input>
            </el-form-item>
            <el-form-item label="用户显示名">
              <el-input v-model="editUserForm.wechat_name"></el-input>
            </el-form-item>
            <el-form-item label="地址">
              <el-input v-model="editUserForm.address"></el-input>
            </el-form-item>
            <el-form-item label="银行账户">
              <el-input v-model="editUserForm.bank"></el-input>
            </el-form-item>
            <el-form-item label="资金账号">
              <el-input v-model="editUserForm.asset_id"></el-input>
            </el-form-item>
          </el-form>
          <span slot="footer" class="dialog-footer">
            <el-button @click="editUserDialogVisible = false">取 消</el-button>
            <el-button type="primary" @click="confirmEditUser">确 定</el-button>
          </span>
        </el-dialog>
        <el-dialog title="重制密码" :visible.sync="editUserPasswordVisible" width="30%">
          <el-form
            :model="editUserPassword"
            label-width="100px"
            :rules="userPasswordFormRules"
            ref="editUserPassword"
          >
            <el-form-item label="用户名">
              <el-input v-model="editUserPassword.username" disabled></el-input>
            </el-form-item>
            <el-form-item label="新密码">
              <el-input v-model="editUserPassword.password"></el-input>
            </el-form-item>
          </el-form>
          <span slot="footer" class="dialog-footer">
            <el-button @click="editUserPasswordVisible = false">取 消</el-button>
            <el-button type="primary" @click="confirmResetPasswordUser">确 定</el-button>
          </span>
        </el-dialog>

        <!-- 文件管理对话框 -->
        <el-dialog title="用户文件管理" :visible.sync="fileDialogVisible" width="60%">
          <div class="file-management" v-if="fileDialogVisible">
            <el-form :model="fileForm" label-width="100px">
              <el-form-item label="用户名">
                <el-input v-model="fileForm.username" disabled></el-input>
              </el-form-item>

              <el-form-item label="上传文件">
                <div class="upload-area">
                  <el-button size="small" type="primary" @click="triggerFileSelect">点击上传</el-button>
                  <input
                    type="file"
                    ref="fileInput"
                    multiple
                    style="display: none"
                    @change="handleFileSelect"
                  />
                  <div class="el-upload__tip">支持上传zip、png、pdf等格式文件，单个文件不超过100MB</div>
                </div>

                <el-table :data="fileList" style="width: 100%" border>
                  <el-table-column prop="name" label="文件名" min-width="180"></el-table-column>
                  <el-table-column prop="size" label="大小" width="120">
                    <template slot-scope="scope">{{ formatFileSize(scope.row.size) }}</template>
                  </el-table-column>
                  <el-table-column prop="upload_time" label="上传时间" width="180"></el-table-column>
                  <el-table-column label="操作" width="150" fixed="right">
                    <template slot-scope="scope">
                      <el-button type="text" size="small" @click="handleDownload(scope.row)">下载</el-button>
                      <el-button type="text" size="small" @click="handleDeleteFile(scope.row)">删除</el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-form-item>
            </el-form>
          </div>
        </el-dialog>
      </el-card>
    </div>
  </d2-container>
</template>

<script>
export default {
  name: "UserManagement",
  data() {
    return {
      // 搜索表单
      searchForm: {
        username: "",
        user_id: "",
        role: ""
      },
      // 用户数据
      usersData: [],
      loading: false,
      currentPage: 1,
      pageSize: 10,

      // 新增用户
      addUserDialogVisible: false,
      addUserForm: {
        username: "",
        password: ""
      },
      editUserPasswordVisible: false,
      editUserPassword: {
        username: "",
        password: ""
      },

      // 编辑用户
      editUserDialogVisible: false,
      editUserForm: {
        username: "",
        user_id: "",
        phone: "",
        email: "",
        role: "",
        account_cookie: "",
        wechat_id: "",
        wechat_name: "",
        bank: "",
        address: "",
        eng_name: "",
        asset_id: ""
      },

      // 文件管理
      fileDialogVisible: false,
      fileForm: {
        username: "",
        user_id: ""
      },
      fileList: [],

      // 表单验证规则
      userFormRules: {
        username: [
          { required: true, message: "请输入用户名", trigger: "blur" },
          { min: 3, max: 20, message: "长度在 3 到 20 个字符", trigger: "blur" }
        ],
        password: [
          { required: true, message: "请输入密码", trigger: "blur" },
          { min: 6, message: "密码长度不能小于 6 个字符", trigger: "blur" }
        ],
        email: [
          { type: "email", message: "请输入正确的邮箱地址", trigger: "blur" }
        ]
      },
      userPasswordFormRules: {
        password: [
          { required: true, message: "请输入密码", trigger: "blur" },
          { min: 6, message: "密码长度不能小于 6 个字符", trigger: "blur" }
        ]
      }
    };
  },

  computed: {
    // 过滤后的用户数据
    filteredUsers() {
      let filtered = [...this.usersData];

      if (this.searchForm.username) {
        filtered = filtered.filter(user =>
          user.username
            ?.toLowerCase()
            .includes(this.searchForm.username.toLowerCase())
        );
      }

      if (this.searchForm.user_id) {
        filtered = filtered.filter(user =>
          user.user_id?.toString().includes(this.searchForm.user_id)
        );
      }

      if (this.searchForm.role) {
        filtered = filtered.filter(user => user.role === this.searchForm.role);
      }

      return filtered;
    },

    // 分页后的用户数据
    paginatedUsers() {
      const startIndex = (this.currentPage - 1) * this.pageSize;
      const endIndex = startIndex + this.pageSize;
      return this.filteredUsers.slice(startIndex, endIndex);
    },

    // 过滤后的总用户数
    totalUsers() {
      return this.filteredUsers.length;
    }
  },

  created() {
    this.fetchUsers();
  },

  methods: {
    // 用户管理相关方法
    async fetchUsers() {
      this.loading = true;
      try {
        const { result } = await this.$api.getUsers();
        this.usersData = result;
      } catch (error) {
        console.error("获取用户列表失败:", error);
        this.$message.error("获取用户列表失败");
      } finally {
        this.loading = false;
      }
    },

    // 搜索相关
    onSearch() {
      this.currentPage = 1;
    },

    onReset() {
      this.searchForm = {
        username: "",
        user_id: "",
        role: ""
      };
      this.currentPage = 1;
    },

    // 分页相关
    handleSizeChange(val) {
      this.pageSize = val;
      this.currentPage = 1;
    },

    handleCurrentChange(val) {
      this.currentPage = val;
    },

    // 用户操作相关
    showAddUserDialog() {
      this.addUserForm = {
        username: "",
        password: ""
      };
      this.addUserDialogVisible = true;
    },

    async confirmAddUser() {
      try {
        await this.$refs.addUserForm.validate();
        const { result } = await this.$api.addUser(this.addUserForm);
        if (result.status === 200) {
          this.$message.success("添加用户成功");
          this.addUserDialogVisible = false;
          await this.fetchUsers();
        } else {
          this.$message.error("添加用户失败: " + result.message);
        }
      } catch (error) {
        console.error("添加用户失败:", error);
        this.$message.error("添加用户失败");
      }
    },

    handleEdit(row) {
      this.editUserForm = { ...row };
      this.editUserDialogVisible = true;
    },
    handleResetPassword(row) {
      this.editUserPassword = {
        username: row.username,
        password: row.password
      };
      this.editUserPasswordVisible = true;
    },

    async confirmResetPasswordUser() {
      try {
        await this.$refs.editUserPassword.validate();
        await this.$api.updateUserPassword(this.editUserPassword);
        this.$message.success("更新用户密码成功");
        this.editUserDialogVisible = false;
        await this.fetchUsers();
      } catch (error) {
        console.error("更新用户密码失败:", error);
        this.$message.error("更新用户密码失败");
      }
    },

    async confirmEditUser() {
      try {
        await this.$refs.editUserForm.validate();
        await this.$api.editUser(this.editUserForm);
        this.$message.success("编辑用户成功");
        this.editUserDialogVisible = false;
        await this.fetchUsers();
      } catch (error) {
        console.error("编辑用户失败:", error);
        this.$message.error("编辑用户失败");
      }
    },

    async handleDelete(row) {
      try {
        await this.$confirm("确定要删除该用户吗？", "提示", {
          type: "warning"
        });
        await this.$api.deleteUser(row.user_id);
        this.$message.success("删除用户成功");
        await this.fetchUsers();
      } catch (error) {
        if (error !== "cancel") {
          console.error("删除用户失败:", error);
          this.$message.error("删除用户失败");
        }
      }
    },

    // 文件管理相关方法
    async handleUserFiles(row) {
      this.fileForm = {
        username: row.username,
        user_id: row.user_id
      };

      this.fileDialogVisible = true;
      await this.fetchUserFiles(row.user_id);
    },

    async fetchUserFiles(userId) {
      try {
        const { result } = await this.$api.getUserFiles(userId);
        this.fileList = result.map(file => ({
          ...file,
          upload_time: this.formatDate(file.upload_time)
        }));
      } catch (error) {
        console.error("获取用户文件失败:", error);
        this.$message.error("获取用户文件失败");
      }
    },

    triggerFileSelect() {
      this.$refs.fileInput.click();
    },

    async handleFileSelect(event) {
      const files = event.target.files;
      if (!files.length) return;

      for (const file of files) {
        if (!this.validateFile(file)) continue;
        await this.uploadFile(file);
      }

      event.target.value = "";
    },

    validateFile(file) {
      const maxSize = 100 * 1024 * 1024; // 100MB
      const allowedTypes = [
        "application/zip",
        "image/png",
        "image/jpeg",
        "application/pdf"
      ];

      if (file.size > maxSize) {
        this.$message.error(`文件 ${file.name} 超过100MB限制`);
        return false;
      }

      if (!allowedTypes.includes(file.type)) {
        this.$message.error(`文件 ${file.name} 类型${file.type}不支持`);
        return false;
      }

      return true;
    },

    async uploadFile(file) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("user_id", this.fileForm.user_id);

      try {
        await this.$api.uploadFile(formData);
        this.$message.success(`文件 ${file.name} 上传成功`);
        await this.fetchUserFiles(this.fileForm.user_id);
      } catch (error) {
        console.error("文件上传失败:", error);
        this.$message.error(`文件 ${file.name} 上传失败`);
      }
    },

    async handleDownload(file) {
      try {
        const response = await this.$api.downloadFile(file.id);
        const url = window.URL.createObjectURL(response);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        this.$message.success("文件下载成功");
      } catch (error) {
        console.error("文件下载失败:", error);
        this.$message.error("文件下载失败");
      }
    },

    async handleDeleteFile(file) {
      try {
        await this.$confirm("确定要删除该文件吗？", "提示", {
          type: "warning"
        });
        await this.$api.deleteFile(file.id);
        this.$message.success("文件删除成功");
        await this.fetchUserFiles(this.fileForm.user_id);
      } catch (error) {
        if (error !== "cancel") {
          console.error("文件删除失败:", error);
          this.$message.error("文件删除失败");
        }
      }
    },

    // 工具方法
    formatFileSize(bytes) {
      if (bytes === 0) return "0 B";
      const k = 1024;
      const sizes = ["B", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return (bytes / Math.pow(k, i)).toFixed(2) + " " + sizes[i];
    },

    formatDate(date) {
      return new Date(date).toLocaleString();
    }
  }
};
</script>

<style scoped>
.user-management {
  padding: 20px;
}
.search-area {
  margin-bottom: 20px;
}
.el-pagination {
  margin-top: 20px;
  text-align: right;
}
.upload-area {
  margin-bottom: 20px;
}
.el-upload__tip {
  color: #666;
  font-size: 12px;
  margin-top: 5px;
  margin-bottom: 15px;
}
</style>