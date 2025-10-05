<template>
  <n-space vertical size="large">
    <!-- Header -->
    <n-space align="center">
      <n-button tertiary circle @click="onCancel">
        <template #icon>
          <n-icon><ArrowLeft16Regular /></n-icon>
        </template>
      </n-button>
      <n-h2 style="margin: 0">Tambah Barang Baru</n-h2>
    </n-space>

    <!-- Form Container -->
    <n-card size="large" :bordered="false">
      <n-form ref="formRef" :model="form" :rules="rules" label-placement="top" size="medium">
        <n-space vertical size="large">
          <!-- Info Barang -->
          <n-card title="Info Barang" size="small">
            <n-space vertical size="medium">
              <n-form-item label="Nama Barang" path="nama_barang" show-require-mark>
                <n-input v-model:value="form.nama_barang" placeholder="Masukkan nama produk" />
              </n-form-item>
              <n-form-item label="Deskripsi Barang">
                <n-input
                  v-model:value="form.deskripsi"
                  type="textarea"
                  placeholder="Deskripsi opsional produk"
                  autosize
                />
              </n-form-item>
            </n-space>
          </n-card>

          <!-- Organisasi Barang -->
          <n-card title="Organisasi Barang" size="small">
            <n-form-item label="Kategori" path="kategori" show-require-mark>
              <n-select
                v-model:value="form.kategori"
                :options="categoryOptions"
                label-field="label"
                value-field="value"
                placeholder="Pilih kategori"
                clearable
                :consistent-menu-width="false"
                :render-label="(option) => option.label"
              />
            </n-form-item>
          </n-card>

          <!-- Foto Barang -->
          <n-card title="Foto Barang" size="small">
            <n-flex align="center" justify="start" gap="24">
              <!-- Image Preview -->
              <div class="flex items-center gap-3">
                <n-avatar
                  :src="previewImage"
                  bordered
                  style="width: 80px; height: 80px; border-radius: 12px"
                />
              </div>

              <!-- Upload Controls -->
              <div class="flex flex-col gap-1">
                <n-upload
                  :custom-request="handleUpload"
                  :show-file-list="false"
                  accept="image/png,image/jpeg"
                >
                  <n-button type="primary">Unggah Foto</n-button>
                </n-upload>
                <n-text depth="3" style="font-size: 12px">Format: JPG/PNG, Maks 2MB</n-text>
              </div>
            </n-flex>
          </n-card>

          <!-- Harga -->
          <n-card size="small" title="Harga Barang">
            <n-form-item label="Harga" path="harga" show-require-mark>
              <n-input-number
                v-model:value="form.harga"
                placeholder="Contoh: 20000"
                :min="0"
                style="width: 100%"
              />
            </n-form-item>
          </n-card>

          <!-- Detail Barang -->
          <n-card size="small">
            <template #header>
              <div>
                <div>Detail Barang</div>
                <n-text depth="3" style="font-size: 12px"
                  >Pilih tipe barang yang sesuai dengan andax</n-text
                >
              </div>
            </template>
            <n-grid :cols="2" :x-gap="16">
              <n-gi>
                <n-form-item label="Kode Barang (SKU)" path="sku" show-require-mark>
                  <n-input v-model:value="form.sku" placeholder="Contoh: SKU001" />
                </n-form-item>
              </n-gi>
              <n-gi>
                <n-form-item label="Unit Barang" path="unit" show-require-mark>
                  <n-input v-model:value="form.unit" placeholder="Contoh: pcs, kg" />
                </n-form-item>
              </n-gi>
            </n-grid>
          </n-card>

          <!-- Add On -->

          <!-- Add On -->
          <n-card size="small" class="mt-4">
            <template #header>
              <n-flex justify="space-between" align="center">
                <n-text strong>Add On</n-text>
                <n-badge type="info" :value="`${addOns.length}/${ADDON_LIMIT}`" size="small">
                  Limit Penambahan Add On
                </n-badge>
              </n-flex>
            </template>

            <!-- Add-on Controls -->
            <n-flex align="center" justify="space-between" wrap gap="12">
              <n-form-item label="Pilih Add On" style="flex: 1; margin-bottom: 0">
                <n-select
                  v-model:value="selectedAddon"
                  placeholder="Pilih Add On"
                  :options="addonOptions"
                  :loading="addonsStore.loading"
                  clearable
                  style="width: 100%"
                />
              </n-form-item>

              <n-button
                type="primary"
                size="medium"
                :disabled="!canAddAddon"
                @click="addAddOn"
                strong
              >
                + Tambah
              </n-button>
            </n-flex>

            <!-- Add-on Limit Notice -->
            <n-alert
              v-if="addOns.length >= ADDON_LIMIT"
              type="warning"
              title="Maksimal 5 Add On"
              class="mt-3"
              show-icon
            >
              Anda sudah mencapai batas maksimum Add On.
            </n-alert>

            <!-- Add-on Table -->
            <n-data-table
              :columns="addonColumns"
              :data="addOns"
              size="small"
              :bordered="true"
              single-line
              class="mt-3"
            />
          </n-card>

          <!-- Actions -->
          <n-space justify="end">
            <n-button @click="onCancel">Batal</n-button>
            <n-button type="primary" :disabled="!canSubmit" @click="onSubmit"> Simpan </n-button>
          </n-space>
        </n-space>
      </n-form>
    </n-card>
  </n-space>
</template>

<script setup>
import { ref, reactive, computed, onMounted, h, watch } from 'vue'
import { NText, useMessage, NSwitch, NIcon, NButton } from 'naive-ui'
import { ArrowLeft16Regular, Delete16Regular } from '@vicons/fluent'
import { useCategoryStore } from '@/stores/categories'
import { useAddonsStore } from '@/stores/addon'
import { useProductStore } from '@/stores/products'
import router from '@/router'

const message = useMessage()

const formRef = ref(null)
const form = reactive({
  nama_barang: '',
  deskripsi: '',
  kategori: null,
  harga: null,
  sku: '',
  unit: '',
  has_variant: false,
  as_addon: false,
})

const imageFile = ref(null)

const rules = {
  nama_barang: { required: true, message: 'Nama produk wajib diisi', trigger: 'blur' },
  kategori: {
    required: true,
    type: ['number', 'string'],
    message: 'Kategori wajib dipilih',
    trigger: ['change', 'blur'],
    validator(_, value) {
      if (value === null || value === undefined || value === '') {
        return new Error('Kategori wajib dipilih')
      }
      return true
    },
  },
  harga: { required: true, type: 'number', message: 'Harga wajib diisi', trigger: 'blur' },
  sku: { required: true, message: 'SKU wajib diisi', trigger: 'blur' },
  unit: { required: true, message: 'Unit wajib diisi', trigger: 'blur' },
}

const categoryStore = useCategoryStore()

const categoryOptions = computed(() => {
  return (
    categoryStore.categories?.map((cat) => ({
      label: cat.name,
      value: cat.id,
    })) ?? []
  )
})

const addonsStore = useAddonsStore()
const product = useProductStore()
const selectedAddons = ref([])

onMounted(async () => {
  await categoryStore.fetchCategories()
  await addonsStore.fetchAddons()
})

const addOns = ref([])

const ADDON_LIMIT = 5

const selectedAddon = ref(null)

const addonOptions = computed(() =>
  addonsStore.addons.map((addon) => ({
    ...addon,
    disabled: addOns.value.some((a) => a.id === addon.id),
  })),
)

const canAddAddon = computed(() => !!selectedAddon.value && addOns.value.length < ADDON_LIMIT)

function addAddOn() {
  const opt = addonsStore.addons.find((a) => a.value === selectedAddon.value)
  if (!opt) return

  addOns.value.push({
    id: opt.value,
    name: opt.label,
    is_active: 1,
    choices: 1,
  })

  selectedAddon.value = null
}

function removeAddOn(id) {
  addOns.value = addOns.value.filter((a) => a.id !== id)
}

const addonColumns = [
  { title: 'Kategori', key: 'name' },
  {
    title: 'Status',
    key: 'status',
    render(row) {
      return h(NSwitch, {
        size: 'small',
        value: row.is_active === 1,
        'onUpdate:value': (val) => (row.is_active = val ? 1 : 0),
      })
    },
  },
  { title: 'Jumlah Pilihan', key: 'choices' },
  {
    title: 'Aksi',
    key: 'action',
    render(row) {
      return h(
        NButton,
        {
          type: 'error',
          tertiary: true,
          size: 'small',
          onClick: () => removeAddOn(row.id),
        },
        {
          icon: () =>
            h(NIcon, { size: 18, class: 'danger' }, { default: () => h(Delete16Regular) }),
        },
      )
    },
  },
]

const previewImage = ref('https://placehold.co/60x60?text=Foto')
const handleUpload = ({ file }) => {
  const rawFile = file?.file ?? file
  if (!rawFile) return

  const isImage = ['image/jpeg', 'image/png', 'image/jpg'].includes(rawFile.type)
  if (!isImage) {
    message.error('Hanya format JPG/PNG yang diperbolehkan')
    return
  }

  const isLt2M = rawFile.size / 1024 / 1024 < 2
  if (!isLt2M) {
    message.error('Ukuran gambar maksimal 2MB')
    return
  }

  imageFile.value = rawFile
  const reader = new FileReader()
  reader.onload = (e) => (previewImage.value = e.target.result)
  reader.readAsDataURL(file.file)
}

const canSubmit = computed(
  () => form.deskripsi && form.kategori && form.harga && form.sku && form.unit,
)

async function onSubmit() {
  console.log(imageFile.value)
  await formRef.value?.validate()
  const payload = {
    nama_barang: form.nama_barang,
    kategori: Number(form.kategori),
    sku: form.sku,
    barcode: form.barcode || null,
    harga: Number(form.harga),
    unit: form.unit,
    deskripsi: form.deskripsi || '',
    as_addon: form.as_addon,
    add_on: addOns.value.map((a) => ({
      id: a.id,
      is_active: !!a.is_active,
    })),
    has_addon: addOns.value.length > 0,
    has_variant: form.has_variant,
  }
  await product.updateData(payload, imageFile.value)
  message.success('Produk berhasil disimpan')
}

function onCancel() {
  router.push({ name: 'ProductList' })
  message.info('Batal menambahkan produk')
}

watch(
  () => form.kategori,
  (val) => {
    if (typeof val === 'string') {
      form.kategori = Number(val)
    }
  },
)
</script>
