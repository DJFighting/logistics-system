<template>
  <div class="page-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="page-title"><el-icon><Van /></el-icon> 车辆管理</span>
          <el-button
            v-if="canEdit"
            type="primary"
            :icon="Plus"
            @click="openDialog()"
          >新增车辆</el-button>
        </div>
      </template>

      <!-- 搜索栏 -->
      <el-row :gutter="12" class="search-bar">
        <el-col :span="6">
          <el-input v-model="search.plateNumber" placeholder="车牌号" clearable @change="loadData" />
        </el-col>
        <el-col :span="6">
          <el-select v-model="search.status" placeholder="车辆状态" clearable @change="loadData">
            <el-option v-for="s in statusOptions" :key="s" :label="s" :value="s" />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-select v-model="search.vehicleType" placeholder="车辆类型" clearable @change="loadData">
            <el-option v-for="t in typeOptions" :key="t" :label="t" :value="t" />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>

      <el-table
        :data="filteredList"
        stripe
        border
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column type="index" label="#" width="50" />
        <el-table-column prop="plateNumber" label="车牌号" width="130" />
        <el-table-column prop="vehicleType" label="车辆类型" width="120" />
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="capacity" label="载重(吨)" width="100" />
        <el-table-column prop="driverName" label="司机" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="insuranceExpiry" label="保险到期" width="120" />
        <el-table-column prop="annualInspectionDate" label="年检日期" width="120" />
        <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
        <el-table-column label="操作" width="160" fixed="right" v-if="canEdit">
          <template #default="{ row }">
            <el-button text type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
            <el-popconfirm title="确认删除该车辆？" @confirm="handleDelete(row.id)">
              <template #reference>
                <el-button text type="danger" :icon="Delete">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑车辆' : '新增车辆'"
      width="580px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="车牌号" prop="plateNumber">
              <el-input v-model="form.plateNumber" placeholder="如：京A12345" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车辆类型" prop="vehicleType">
              <el-select v-model="form.vehicleType" placeholder="选择类型" style="width: 100%;">
                <el-option v-for="t in typeOptions" :key="t" :label="t" :value="t" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌" prop="brand">
              <el-input v-model="form.brand" placeholder="车辆品牌" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="载重(吨)" prop="capacity">
              <el-input-number v-model="form.capacity" :min="1" :max="100" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="form.status" style="width: 100%;">
                <el-option v-for="s in statusOptions" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="司机姓名" prop="driverName">
              <el-input v-model="form.driverName" placeholder="配属司机" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="购置日期" prop="purchaseDate">
              <el-date-picker v-model="form.purchaseDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保险到期" prop="insuranceExpiry">
              <el-date-picker v-model="form.insuranceExpiry" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="年检日期" prop="annualInspectionDate">
              <el-date-picker v-model="form.annualInspectionDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="备注信息" />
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
import { getVehicles, addVehicle, updateVehicle, deleteVehicle } from '@/api/dispatch'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const canEdit = computed(() => userStore.hasPermission('dispatch:edit'))

const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const list = ref<Record<string, unknown>[]>([])

const search = reactive({ plateNumber: '', status: '', vehicleType: '' })

const statusOptions = ['正常', '维修中', '停用']
const typeOptions = ['厢式货车', '平板车', '冷藏车', '危险品运输车', '散装水泥车']

const filteredList = computed(() => {
  return list.value.filter(item => {
    const plateOk = !search.plateNumber || String(item.plateNumber).includes(search.plateNumber)
    const statusOk = !search.status || item.status === search.status
    const typeOk = !search.vehicleType || item.vehicleType === search.vehicleType
    return plateOk && statusOk && typeOk
  })
})

const defaultForm = () => ({
  id: undefined as number | undefined,
  plateNumber: '',
  vehicleType: '厢式货车',
  brand: '',
  capacity: 10,
  status: '正常',
  driverName: '',
  purchaseDate: '',
  insuranceExpiry: '',
  annualInspectionDate: '',
  remark: ''
})

const form = reactive(defaultForm())

const rules = {
  plateNumber: [{ required: true, message: '请填写车牌号', trigger: 'blur' }],
  vehicleType: [{ required: true, message: '请选择车辆类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

function statusTagType(status: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
    '正常': 'success', '维修中': 'warning', '停用': 'danger'
  }
  return map[status] || 'info'
}

function openDialog(row?: Record<string, unknown>) {
  Object.assign(form, defaultForm())
  if (row) {
    Object.assign(form, row)
    isEdit.value = true
  } else {
    isEdit.value = false
  }
  dialogVisible.value = true
}

function resetSearch() {
  search.plateNumber = ''
  search.status = ''
  search.vehicleType = ''
}

async function loadData() {
  loading.value = true
  try {
    const res = await getVehicles() as { data: { list: Record<string, unknown>[] } }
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
        await updateVehicle(form.id, form)
        ElMessage.success('更新成功')
      } else {
        await addVehicle(form)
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
  await deleteVehicle(id)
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

.search-bar {
  margin-bottom: 16px;
}
</style>
