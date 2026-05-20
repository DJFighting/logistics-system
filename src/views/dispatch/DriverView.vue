<template>
  <div class="page-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="page-title"><el-icon><User /></el-icon> 驾驶员管理</span>
          <el-button v-if="canEdit" type="primary" :icon="Plus" @click="openDialog()">新增驾驶员</el-button>
        </div>
      </template>

      <el-row :gutter="12" class="search-bar">
        <el-col :span="6">
          <el-input v-model="search.name" placeholder="姓名" clearable @change="filterList" />
        </el-col>
        <el-col :span="6">
          <el-select v-model="search.status" placeholder="在职状态" clearable @change="filterList">
            <el-option v-for="s in statusOptions" :key="s" :label="s" :value="s" />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-select v-model="search.licenseType" placeholder="驾照类型" clearable @change="filterList">
            <el-option v-for="t in licenseTypes" :key="t" :label="t" :value="t" />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>

      <el-table :data="filteredList" stripe border v-loading="loading">
        <el-table-column type="index" label="#" width="50" />
        <el-table-column prop="name" label="姓名" width="90" />
        <el-table-column prop="idCard" label="身份证号" width="180" show-overflow-tooltip />
        <el-table-column prop="phone" label="联系电话" width="130" />
        <el-table-column prop="licenseType" label="驾照类型" width="100" />
        <el-table-column prop="drivingAge" label="驾龄(年)" width="90" />
        <el-table-column prop="licenseExpiry" label="驾照到期" width="120" />
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="住址" min-width="140" show-overflow-tooltip />
        <el-table-column prop="entryDate" label="入职日期" width="120" />
        <el-table-column label="操作" width="160" fixed="right" v-if="canEdit">
          <template #default="{ row }">
            <el-button text type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
            <el-popconfirm title="确认删除该驾驶员？" @confirm="handleDelete(row.id)">
              <template #reference>
                <el-button text type="danger" :icon="Delete">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑驾驶员' : '新增驾驶员'" width="560px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="form.phone" placeholder="手机号码" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="身份证号" prop="idCard">
              <el-input v-model="form.idCard" placeholder="身份证号码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="驾照类型" prop="licenseType">
              <el-select v-model="form.licenseType" style="width: 100%;">
                <el-option v-for="t in licenseTypes" :key="t" :label="t" :value="t" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="驾龄(年)" prop="drivingAge">
              <el-input-number v-model="form.drivingAge" :min="0" :max="50" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="驾照到期" prop="licenseExpiry">
              <el-date-picker v-model="form.licenseExpiry" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="在职状态" prop="status">
              <el-select v-model="form.status" style="width: 100%;">
                <el-option v-for="s in statusOptions" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入职日期" prop="entryDate">
              <el-date-picker v-model="form.entryDate" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="住址">
              <el-input v-model="form.address" placeholder="住址" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.remark" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { Plus, Edit, Delete, Refresh } from '@element-plus/icons-vue'
import { getDrivers, addDriver, updateDriver, deleteDriver } from '@/api/dispatch'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const canEdit = computed(() => userStore.hasPermission('dispatch:edit'))

const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const list = ref<Record<string, unknown>[]>([])

const search = reactive({ name: '', status: '', licenseType: '' })
const statusOptions = ['在职', '离职', '休假']
const licenseTypes = ['A1', 'A2', 'B1', 'B2', 'C1']

const filteredList = computed(() =>
  list.value.filter(item => {
    const nameOk = !search.name || String(item.name).includes(search.name)
    const statusOk = !search.status || item.status === search.status
    const licenseOk = !search.licenseType || item.licenseType === search.licenseType
    return nameOk && statusOk && licenseOk
  })
)

const defaultForm = () => ({
  id: undefined as number | undefined,
  name: '', phone: '', idCard: '',
  licenseType: 'C1', drivingAge: 1,
  licenseExpiry: '', status: '在职',
  address: '', entryDate: '', remark: ''
})

const form = reactive(defaultForm())

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入电话', trigger: 'blur' }],
  idCard: [{ required: true, message: '请输入身份证号', trigger: 'blur' }],
  licenseType: [{ required: true, trigger: 'change' }]
}

function statusTagType(status: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
    '在职': 'success', '离职': 'danger', '休假': 'warning'
  }
  return map[status] || 'info'
}

function openDialog(row?: Record<string, unknown>) {
  Object.assign(form, defaultForm())
  if (row) { Object.assign(form, row); isEdit.value = true }
  else { isEdit.value = false }
  dialogVisible.value = true
}

function resetSearch() {
  search.name = ''; search.status = ''; search.licenseType = ''
}

async function loadData() {
  loading.value = true
  try {
    const res = await getDrivers() as { data: { list: Record<string, unknown>[] } }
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
        await updateDriver(form.id, form)
        ElMessage.success('更新成功')
      } else {
        await addDriver(form)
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
  await deleteDriver(id)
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
