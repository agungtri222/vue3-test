<template>
  <n-space vertical size="large">
    <!-- Header -->
    <n-space align="center">
      <n-button tertiary circle @click="onCancel">
        <template #icon>
          <n-icon><ArrowLeft16Regular /></n-icon>
        </template>
      </n-button>
      <n-h2 style="margin: 0">Edit Barang</n-h2>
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
            <n-flex align="center" justify="space-between" style="width: 100%">
              <n-flex align="center">
                <n-avatar
                  :src="previewImage"
                  size="large"
                  bordered
                  style="width: 60px; height: 60px"
                />
                <div>
                  <div style="font-weight: 500">Unggah foto</div>
                  <div style="font-size: 12px; color: gray">Format .png & .jpg up to 2MB</div>
                </div>
              </n-flex>
              <n-upload
                :show-file-list="false"
                accept="image/png,image/jpeg"
                :on-change="handleUpload"
              >
                <n-button type="primary">Unggah Foto</n-button>
              </n-upload>
            </n-flex>
            <n-text depth="3" style="font-size: 12px">* jpg/png, maksimal 2MB</n-text>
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
                  >Ubah detail produk sesuai kebutuhan</n-text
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
            <n-flex align="center" justify="space-between" gap="12">
              <n-form-item label="Pilih Add On" style="flex: 1; margin-bottom: 0">
                <n-select
                  v-model:value="selectedAddon"
                  :options="addonOptions"
                  label-field="label"
                  value-field="value"
                  placeholder="Pilih Add On"
                  clearable
                  :consistent-menu-width="false"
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
            <n-button type="primary" :disabled="!canSubmit" @click="onSubmit"
              >Simpan Perubahan</n-button
            >
          </n-space>
        </n-space>
      </n-form>
    </n-card>
  </n-space>
</template>

<script setup>
import { ref, reactive, computed, onMounted, h, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMessage, NSwitch, NButton, NIcon } from 'naive-ui'
import { ArrowLeft16Regular, Delete16Regular } from '@vicons/fluent'
import { useCategoryStore } from '@/stores/categories'
import { useAddonsStore } from '@/stores/addon'
import { useProductStore } from '@/stores/products'

const router = useRouter()
const route = useRoute()
const message = useMessage()
const productStore = useProductStore()
const categoryStore = useCategoryStore()
const addonsStore = useAddonsStore()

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
const addOns = ref([])
const ADDON_LIMIT = 5
const selectedAddon = ref(null)
const imageFile = ref(null)
const previewImage = ref('https://placehold.co/60x60?text=Foto')

// 🧠 Validation Rules
const rules = {
  nama_barang: [{ required: true, message: 'Nama barang wajib diisi', trigger: 'blur' }],
  kategori: {
    required: true,
    type: 'number',
    message: 'Kategori wajib dipilih',
    trigger: ['blur', 'change'],
  },
  harga: [{ required: true, type: 'number', message: 'Harga wajib diisi', trigger: 'blur' }],
  sku: [{ required: true, message: 'SKU wajib diisi', trigger: 'blur' }],
  unit: [{ required: true, message: 'Unit wajib diisi', trigger: 'blur' }],
}

onMounted(async () => {
  await categoryStore.fetchCategories()
  await addonsStore.fetchAddons()
  const id = route.params.id
  const product = await productStore.getDetail(id)

  if (product) {
    form.id = product.id
    form.nama_barang = product.name
    form.deskripsi = product.description || ''
    form.kategori = product.category?.id
    form.harga = Number(product.price)
    form.sku = product.sku
    form.unit = product.unit
    form.as_addon = product.as_addon === 1
    form.has_variant = product.has_variant === 1
    if (!form.has_variant) {
      form.variant_change = false
      form.variant_clear = false
    } else {
      form.variant_change = product.variant_change === 1
      form.variant_clear = product.variant_clear === 1
    }
    addOns.value =
      product.add_on_link?.map((a) => ({
        id: a.add_on_group.id,
        name: a.add_on_group.name,
        is_active: a.add_on_group.is_active,
        choices: a.add_on_group.add_on_item_count,
      })) || []
    previewImage.value = product.image || previewImage.value
  }
})

const categoryOptions = computed(() =>
  categoryStore.categories.map((cat) => ({
    label: cat.name,
    value: Number(cat.id),
  })),
)

const addonOptions = computed(() => {
  if (!Array.isArray(addonsStore.addons)) return []

  return addonsStore.addons.map((addon) => ({
    label: addon.name ?? '',
    value: Number(addon.id),
    disabled: addOns.value.some((a) => a.id === addon.id) || addOns.value.length >= ADDON_LIMIT,
  }))
})

function handleUpload({ file }) {
  const rawFile = file?.file ?? file
  if (!rawFile) return

  const isImage = ['image/jpeg', 'image/png', 'image/jpg'].includes(rawFile.type)
  if (!isImage) return message.error('Hanya format JPG/PNG yang diperbolehkan')

  if (rawFile.size / 1024 / 1024 > 2) return message.error('Ukuran gambar maksimal 2MB')

  imageFile.value = rawFile
  const reader = new FileReader()
  reader.onload = (e) => (previewImage.value = e.target.result)
  reader.readAsDataURL(rawFile)
}

function addAddOn() {
  const opt = addonsStore.addons.find((a) => a.id === selectedAddon.value)
  if (!opt) return message.warning('Pilih Add On terlebih dahulu')

  if (addOns.value.some((a) => a.id === opt.id)) {
    return message.warning('Add On ini sudah ditambahkan')
  }

  addOns.value.push({
    id: Number(opt.id),
    name: opt.name,
    is_active: 1,
    choices: opt.add_on_item_count || 1,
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
        { type: 'error', tertiary: true, size: 'small', onClick: () => removeAddOn(row.id) },
        { icon: () => h(NIcon, { size: 18 }, { default: () => h(Delete16Regular) }) },
      )
    },
  },
]

const canAddAddon = computed(() => !!selectedAddon.value && addOns.value.length < ADDON_LIMIT)
const canSubmit = computed(
  () => form.nama_barang && form.kategori && form.harga && form.sku && form.unit,
)

async function onSubmit() {
  await formRef.value?.validate()

  const payload = {
    id: form.id,
    nama_barang: form.nama_barang,
    kategori: Number(form.kategori),
    sku: form.sku,
    barcode: null,
    harga: Number(form.harga),
    unit: form.unit,
    deskripsi: form.deskripsi || '',
    as_addon: form.as_addon ? true : false,
    add_on: addOns.value.map((a) => ({
      id: a.id,
      is_active: a.is_active === 1,
    })),
    has_addon: addOns.value.length > 0,
    has_variant: form.has_variant,
    variant_change: form.variant_change ? true : false,
    variant_clear: form.variant_clear ? true : false,
  }

  await productStore.updateData(payload, imageFile.value)
  message.success('Perubahan produk berhasil disimpan')
  router.push({ name: 'ProductList' })
}

function onCancel() {
  router.push({ name: 'ProductList' })
  message.info('Batal mengedit produk')
}

watch(
  () => form.kategori,
  (val) => {
    if (val && typeof val === 'string') form.kategori = Number(val)
  },
)
</script>
