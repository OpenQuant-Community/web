<template>
  <div class="excel-uploader">
    <h1>Excel File Uploader</h1>
    <input type="file" ref="fileInput" @change="handleFileChange" accept=".xlsx,.xls">
    <button @click="uploadFile" :disabled="!selectedFile">Upload</button>
    
    <div v-if="uploadStatus" class="status-message" :class="{ error: uploadStatus.includes('Invalid') }">
      {{ uploadStatus }}
    </div>
    
    <div v-if="previewData" class="preview">
      <h2>Data Preview:</h2>
      <div v-html="previewData"></div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'ExcelUploader',
  data() {
    return {
      selectedFile: null,
      uploadStatus: '',
      previewData: null
    };
  },
  methods: {
    handleFileChange(event) {
      this.selectedFile = event.target.files[0];
      this.uploadStatus = '';
      this.previewData = null;
    },
    async uploadFile() {
      if (!this.selectedFile) {
        this.uploadStatus = 'Please select a file first.';
        return;
      }

      const formData = new FormData();
      formData.append('file', this.selectedFile);

      try {
        const response = await axios.post('http://quantaxis.tech:9393/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });

        this.uploadStatus = `File ${this.selectedFile.name} is uploaded successfully.`;
        this.previewData = response.data.split('<br>Preview of the data:<br>')[1];
      } catch (error) {
        this.uploadStatus = `Upload failed: ${error.response?.data || error.message}`;
      }
    }
  }
};
</script>

<style scoped>
.excel-uploader {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}

input[type="file"] {
  margin-bottom: 10px;
}

button {
  padding: 5px 10px;
  background-color: #4CAF50;
  color: white;
  border: none;
  cursor: pointer;
}

button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.status-message {
  margin-top: 10px;
  padding: 10px;
  background-color: #e6f7ff;
  border: 1px solid #91d5ff;
}

.status-message.error {
  background-color: #fff2f0;
  border-color: #ffccc7;
}

.preview {
  margin-top: 20px;
  border: 1px solid #d9d9d9;
  padding: 10px;
}
</style>