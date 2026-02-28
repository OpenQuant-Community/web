<template>
  <d2-container>
    <div>
      <h2>新聞管理</h2>
      <el-button type="primary" icon="el-icon-plus" @click="showForm = true" style="margin-bottom: 20px;">
        新增文章
      </el-button>

      <!-- 文章列表 -->
      <el-table :data="newsList" stripe style="width: 100%">
        <el-table-column prop="title" label="標題" min-width="200"></el-table-column>
        <el-table-column prop="category" label="分類" width="120"></el-table-column>
        <el-table-column prop="date" label="日期" width="120"></el-table-column>
        <el-table-column prop="status" label="狀態" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 'published' ? 'success' : 'info'" size="small">
              {{ scope.row.status === 'published' ? '已發佈' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template slot-scope="scope">
            <el-button size="mini" @click="editArticle(scope.row)">編輯</el-button>
            <el-button size="mini" type="danger" @click="deleteArticle(scope.row)">刪除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 新增/編輯表單 -->
      <el-dialog :title="editingId ? '編輯文章' : '新增文章'" :visible.sync="showForm" width="600px">
        <el-form :model="form" label-width="80px">
          <el-form-item label="標題">
            <el-input v-model="form.title"></el-input>
          </el-form-item>
          <el-form-item label="分類">
            <el-select v-model="form.category">
              <el-option label="技術更新" value="技術更新"></el-option>
              <el-option label="市場觀點" value="市場觀點"></el-option>
              <el-option label="社區動態" value="社區動態"></el-option>
              <el-option label="活動公告" value="活動公告"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="摘要">
            <el-input v-model="form.summary" type="textarea" :rows="3"></el-input>
          </el-form-item>
          <el-form-item label="內容">
            <el-input v-model="form.content" type="textarea" :rows="8"></el-input>
          </el-form-item>
          <el-form-item label="狀態">
            <el-radio-group v-model="form.status">
              <el-radio label="draft">草稿</el-radio>
              <el-radio label="published">發佈</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
        <div slot="footer">
          <el-button @click="showForm = false">取消</el-button>
          <el-button type="primary" @click="saveArticle">保存</el-button>
        </div>
      </el-dialog>
    </div>
  </d2-container>
</template>

<script>
export default {
  name: 'NewsAdminPage',
  data () {
    return {
      showForm: false,
      editingId: null,
      form: {
        title: '',
        category: '技術更新',
        summary: '',
        content: '',
        status: 'draft'
      },
      newsList: [
        { _id: '1', title: 'QUANTAXIS 5.0 全新發佈', category: '技術更新', date: '2026-02-20', status: 'published' },
        { _id: '2', title: '2026年一季度市場展望', category: '市場觀點', date: '2026-02-15', status: 'published' },
        { _id: '3', title: '開源社區年度回顧', category: '社區動態', date: '2026-01-30', status: 'draft' }
      ]
    }
  },
  methods: {
    editArticle (row) {
      this.editingId = row._id
      this.form = { ...row }
      this.showForm = true
    },
    deleteArticle (row) {
      this.$confirm('確定刪除此文章?', '提示', { type: 'warning' })
        .then(() => {
          this.newsList = this.newsList.filter(n => n._id !== row._id)
          this.$message.success('已刪除')
        })
        .catch(() => {})
    },
    saveArticle () {
      if (this.editingId) {
        const idx = this.newsList.findIndex(n => n._id === this.editingId)
        if (idx !== -1) this.$set(this.newsList, idx, { ...this.form, _id: this.editingId })
      } else {
        this.newsList.unshift({
          ...this.form,
          _id: Date.now().toString(),
          date: new Date().toISOString().slice(0, 10)
        })
      }
      this.showForm = false
      this.editingId = null
      this.form = { title: '', category: '技術更新', summary: '', content: '', status: 'draft' }
      this.$message.success('保存成功')
    }
  }
}
</script>
