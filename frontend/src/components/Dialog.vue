<!-- src/components/Dialog.vue -->
<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    :width="width"
    :before-close="handleClose"
  >
    <slot></slot>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'GlobalDialog',
  data() {
    return {
      dialogVisible: false,
      title: '',
      width: '30%',
      resolveCallback: null,
      rejectCallback: null
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.rejectCallback && this.rejectCallback()
    },
    handleConfirm() {
      this.dialogVisible = false
      this.resolveCallback && this.resolveCallback()
    },
    showDialog({ title = '提示', width = '30%' } = {}) {
      this.title = title
      this.width = width
      this.dialogVisible = true
      
      return new Promise((resolve, reject) => {
        this.resolveCallback = resolve
        this.rejectCallback = reject
      })
    }
  }
}
</script>