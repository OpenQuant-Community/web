<template>
  <div>
    <section class="section" style="padding-top: 120px;">
      <div class="container" style="text-align: center;">
        <h1 style="font-size: 48px; font-weight: 800; color: var(--text-primary); margin-bottom: 16px;">
          联系我们
        </h1>
        <p style="font-size: 20px; color: var(--text-secondary); max-width: 700px; margin: 0 auto;">
          欢迎就合作、咨询或技术问题与我们沟通
        </p>
      </div>
    </section>

    <section class="section section--dark">
      <div class="container">
        <div class="grid grid--2">
          <!-- 联系表单 -->
          <div class="tech-card">
            <h3 style="font-size: 20px; color: var(--text-primary); margin-bottom: 24px;">发送消息</h3>
            <form @submit.prevent="submitForm">
              <div class="form-group">
                <label>姓名</label>
                <input v-model="form.name" type="text" placeholder="您的姓名" required />
              </div>
              <div class="form-group">
                <label>邮箱</label>
                <input v-model="form.email" type="email" placeholder="your@email.com" required />
              </div>
              <div class="form-group">
                <label>主题</label>
                <select v-model="form.subject">
                  <option value="合作咨询">合作咨询</option>
                  <option value="技术支持">技术支持</option>
                  <option value="推荐项目">推荐项目加入指南</option>
                  <option value="产品定价">产品定价</option>
                  <option value="其他">其他</option>
                </select>
              </div>
              <div class="form-group">
                <label>消息内容</label>
                <textarea v-model="form.message" rows="5" placeholder="请描述您的需求..." required></textarea>
              </div>
              <button type="submit" class="btn-tech" style="width: 100%;">
                {{ submitting ? '发送中...' : '发送消息' }}
              </button>
              <p v-if="submitted" style="color: var(--accent-green); text-align: center; margin-top: 12px;">
                消息已发送，我们会尽快回复！
              </p>
            </form>
          </div>

          <!-- 联系信息 -->
          <div>
            <tech-card icon="fa fa-github" title="GitHub">
              <p style="color: var(--text-secondary); margin-top: 8px;">
                <a href="https://github.com/QUANTAXIS" target="_blank" style="color: var(--accent-cyan); text-decoration: none;">
                  github.com/QUANTAXIS
                </a>
              </p>
            </tech-card>
            <tech-card icon="fa fa-envelope" title="电子邮件" style="margin-top: 16px;">
              <p style="color: var(--text-secondary); margin-top: 8px;">quantaxis@quantaxis.com</p>
            </tech-card>
            <tech-card icon="fa fa-wechat" title="微信社区" style="margin-top: 16px;">
              <p style="color: var(--text-secondary); margin-top: 8px;">关注微信公众号「QUANTAXIS」加入社区群</p>
            </tech-card>
            <tech-card icon="fa fa-map-marker" title="办公地点" style="margin-top: 16px;">
              <p style="color: var(--text-secondary); margin-top: 8px;">中国 · 杭州</p>
            </tech-card>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import TechCard from '@/components/public/TechCard'

export default {
  name: 'ContactPage',
  components: { TechCard },
  data () {
    return {
      form: { name: '', email: '', subject: '合作咨询', message: '' },
      submitting: false,
      submitted: false
    }
  },
  methods: {
    async submitForm () {
      this.submitting = true
      try {
        await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.form)
        })
        this.submitted = true
        this.form = { name: '', email: '', subject: '合作咨询', message: '' }
      } catch (e) {
        console.error('Submit failed:', e)
      }
      this.submitting = false
    }
  }
}
</script>

<style lang="scss" scoped>
.form-group {
  margin-bottom: 20px;

  label {
    display: block;
    font-size: 14px;
    color: var(--text-secondary);
    margin-bottom: 6px;
    font-weight: 500;
  }

  input, select, textarea {
    width: 100%;
    padding: 12px 16px;
    background: #ffffff;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 0;
    color: #000;
    font-size: 14px;
    font-family: var(--font-family);
    transition: border-color 0.15s ease;
    box-sizing: border-box;

    &:focus {
      outline: none;
      border-color: #000;
    }

    &::placeholder { color: #bbb; }
  }

  select { appearance: none; cursor: pointer; }
  textarea { resize: vertical; min-height: 120px; }
}
</style>
