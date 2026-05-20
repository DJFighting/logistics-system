<template>
  <div class="page-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="page-title"><el-icon><Document /></el-icon> 招标项目管理</span>
          <el-button v-if="canEdit" type="primary" :icon="Plus" @click="openDialog()">新增招标项目</el-button>
        </div>
      </template>

      <!-- 搜索 -->
      <el-row :gutter="12" class="search-bar">
        <el-col :span="6">
          <el-input v-model="search.projectName" placeholder="项目名称" clearable @change="filterList" />
        </el-col>
        <el-col :span="5">
          <el-select v-model="search.status" placeholder="项目状态" clearable @change="filterList">
            <el-option v-for="s in tenderStatuses" :key="s" :label="s" :value="s" />
          </el-select>
        </el-col>
        <el-col :span="5">
          <el-select v-model="search.depositStatus" placeholder="保证金状态" clearable @change="filterList">
            <el-option v-for="s in depositStatuses" :key="s" :label="s" :value="s" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>

      <el-table :data="filteredList" stripe border v-loading="loading" style="width: 100%">
        <el-table-column type="index" label="#" width="50" />
        <el-table-column prop="projectName" label="项目名称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="projectCode" label="项目编号" width="130" />
        <el-table-column prop="fileName" label="招标文件" min-width="130" show-overflow-tooltip />
        <el-table-column prop="fileUploader" label="制单人" width="90" />
        <el-table-column prop="registrationDeadline" label="截止报名" width="115" />
        <el-table-column prop="bidOpenDate" label="开标日期" width="115" />
        <el-table-column prop="estimatedAmount" label="预计金额(元)" width="130">
          <template #default="{ row }">
            {{ formatMoney(row.estimatedAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="depositAmount" label="保证金(元)" width="115">
          <template #default="{ row }">
            {{ formatMoney(row.depositAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="depositStatus" label="保证金状态" width="110">
          <template #default="{ row }">
            <el-tag :type="depositTagType(row.depositStatus)" size="small">{{ row.depositStatus }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="项目状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="followUpRecord" label="后续情况" min-width="140" show-overflow-tooltip />
        <el-table-column label="操作" width="160" fixed="right" v-if="canEdit">
          <template #default="{ row }">
            <el-button text type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
            <el-popconfirm title="确认删除此项目？" @confirm="handleDelete(row.id)">
              <template #reference>
                <el-button text type="danger" :icon="Delete">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
        <el-table-column label="查看" width="80" fixed="right" v-if="!canEdit">
          <template #default="{ row }">
            <el-button text type="primary" :icon="View" @click="openDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="680px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px" v-if="!readOnly">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="项目名称" prop="projectName">
              <el-input v-model="form.projectName" placeholder="招标项目名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目编号" prop="projectCode">
              <el-input v-model="form.projectCode" placeholder="项目编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="招标文件名" prop="fileName">
              <el-input v-model="form.fileName" placeholder="文件名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制单人" prop="fileUploader">
              <el-input v-model="form.fileUploader" placeholder="制单人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="截止报名时间" prop="registrationDeadline">
              <el-date-picker v-model="form.registrationDeadline" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开标日期" prop="bidOpenDate">
              <el-date-picker v-model="form.bidOpenDate" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预计金额(元)" prop="estimatedAmount">
              <el-input-number v-model="form.estimatedAmount" :min="0" :step="10000" style="width: 100%;" :controls="false" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保证金(元)" prop="depositAmount">
              <el-input-number v-model="form.depositAmount" :min="0" :step="1000" style="width: 100%;" :controls="false" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保证金状态" prop="depositStatus">
              <el-select v-model="form.depositStatus" style="width: 100%;">
                <el-option v-for="s in depositStatuses" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目状态" prop="status">
              <el-select v-model="form.status" style="width: 100%;">
                <el-option v-for="s in tenderStatuses" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.status === '中标'">
            <el-form-item label="中标金额(元)">
              <el-input-number v-model="form.winAmount" :min="0" style="width: 100%;" :controls="false" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="后续情况录入">
              <el-input v-model="form.followUpRecord" type="textarea" :rows="3" placeholder="投标后续跟进情况记录" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.remark" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <!-- 只读详情 -->
      <el-descriptions v-else :column="2" border>
        <el-descriptions-item label="项目名称">{{ form.projectName }}</el-descriptions-item>
        <el-descriptions-item label="项目编号">{{ form.projectCode }}</el-descriptions-item>
        <el-descriptions-item label="招标文件">{{ form.fileName }}</el-descriptions-item>
        <el-descriptions-item label="制单人">{{ form.fileUploader }}</el-descriptions-item>
        <el-descriptions-item label="截止报名">{{ form.registrationDeadline }}</el-descriptions-item>
        <el-descriptions-item label="开标日期">{{ form.bidOpenDate }}</el-descriptions-item>
        <el-descriptions-item label="预计金额">{{ formatMoney(form.estimatedAmount) }} 元</el-descriptions-item>
        <el-descriptions-item label="保证金">{{ formatMoney(form.depositAmount) }} 元</el-descriptions-item>
        <el-descriptions-item label="保证金状态">
          <el-tag :type="depositTagType(form.depositStatus)" size="small">{{ form.depositStatus }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="项目状态">
          <el-tag :type="statusTagType(form.status)" size="small">{{ form.status }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="后续情况" :span="2">{{ form.followUpRecord }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ form.remark }}</el-descriptions-item>
      </el-descriptions>

      <template #footer>
        <el-button @click="dialogVisible = false">{{ readOnly ? '关闭' : '取消' }}</el-button>
        <el-button v-if="!readOnly" type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { Plus, Edit, Delete, Refresh, View } from '@element-plus/icons-vue'
import { getTenders, addTender, updateTender, deleteTender } from '@/api/tender'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const canEdit = computed(() => userStore.hasPermission('tender:edit'))

const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const readOnly = ref(false)
const formRef = ref<FormInstance>()
const list = ref<Record<string, unknown>[]>([])

const search = reactive({ projectName: '', status: '', depositStatus: '' })
const tenderStatuses = ['进行中', '中标', '未中标', '已撤标']
const depositStatuses = ['已缴纳', '未缴纳', '已退还']

const filteredList = computed(() =>
  list.value.filter(item => {
    const nameOk = !search.projectName || String(item.projectName).includes(search.projectName)
    const statusOk = !search.status || item.status === search.status
    const depositOk = !search.depositStatus || item.depositStatus === search.depositStatus
    return nameOk && statusOk && depositOk
  })
)

const dialogTitle = computed(() => {
  if (readOnly.value) return '招标项目详情'
  return isEdit.value ? '编辑招标项目' : '新增招标项目'
})

const defaultForm = () => ({
  id: undefined as number | undefined,
  projectName: '', projectCode: '',
  fileName: '', fileUploader: '', fileDate: '',
  registrationDeadline: '', bidOpenDate: '',
  estimatedAmount: 0, depositAmount: 0,
  depositStatus: '未缴纳', status: '进行中',
  winAmount: 0, creator: '', followUpRecord: '', remark: ''
})

const form = reactive(defaultForm())

const rules = {
  projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  fileUploader: [{ required: true, message: '请输入制单人', trigger: 'blur' }],
  bidOpenDate: [{ required: true, message: '请选择开标日期', trigger: 'change' }],
  depositStatus: [{ required: true, trigger: 'change' }],
  status: [{ required: true, trigger: 'change' }]
}

function formatMoney(val: unknown) {
  const num = Number(val)
  if (isNaN(num)) return '-'
  return num.toLocaleString('zh-CN')
}

function statusTagType(status: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
    '进行中': '', '中标': 'success', '未中标': 'danger', '已撤标': 'info'
  }
  return map[status] || 'info'
}

function depositTagType(status: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
    '已缴纳': 'success', '未缴纳': 'danger', '已退还': 'info'
  }
  return map[status] || 'info'
}

function openDialog(row?: Record<string, unknown>) {
  Object.assign(form, defaultForm())
  readOnly.value = false
  if (row) { Object.assign(form, row); isEdit.value = true }
  else { isEdit.value = false }
  dialogVisible.value = true
}

function openDetail(row: Record<string, unknown>) {
  Object.assign(form, row)
  readOnly.value = true
  dialogVisible.value = true
}

function resetSearch() {
  search.projectName = ''; search.status = ''; search.depositStatus = ''
}

async function loadData() {
  loading.value = true
  try {
    const res = await getTenders() as { data: { list: Record<string, unknown>[] } }
    list.value = res.data.list
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      if (isEdit.value && form.id != null) {
        await updateTender(form.id, form)
        ElMessage.success('更新成功')
      } else {
        await addTender(form)
        ElMessage.success('添加成功')
      }
      dialogVisible.value = false
      loadData()
    } finally {
      submitting.value = false
    }
  })
}

async function handleDelete(id: number) {
  await deleteTender(id)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.page-title {
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}
.search-bar { margin-bottom: 16px; }
</style>
