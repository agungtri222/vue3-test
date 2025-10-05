<template>
  <n-card title="Daftar Produk" size="medium" :bordered="false">
    <n-space vertical size="large" class="w-full">
      <!-- Add Button Row -->
      <n-space justify="end" class="w-full">
        <n-button color="#0B557F" @click="handleAddProduct"> + Tambah Barang </n-button>
      </n-space>

      <n-card bordered>
        <n-space vertical size="large" class="w-full">
          <!-- Filters and Controls -->
          <n-space justify="space-between" align="center" class="w-full">
            <n-space>
              <template v-if="selectedCount > 0">
                <span>{{ selectedCount }} Produk dipilih</span>
                <n-button @click="bulkUpdate('ON')" quaternary color="#0B557F" size="small"
                  >Aktifkan</n-button
                >
                <n-button @click="bulkUpdate('OFF')" quaternary color="#0B557F" size="small"
                  >Nonaktifkan</n-button
                >
              </template>

              <template v-else>
                <n-radio-group
                  v-model:value="statusLocal"
                  @update:value="onStatusChange"
                  class="custom-radio-group"
                >
                  <n-radio-button value="all" class="custom-radio-btn">Semua Barang</n-radio-button>
                  <n-radio-button value="active" class="custom-radio-btn">Aktif</n-radio-button>
                  <n-radio-button value="inactive" class="custom-radio-btn"
                    >Nonaktif</n-radio-button
                  >
                </n-radio-group>
              </template>
            </n-space>

            <n-space>
              <n-select
                v-model:value="perPageLocal"
                :options="perPageOptions"
                placeholder="Tampilkan"
                style="width: 120px"
              />
              <n-input
                v-model:value="searchLocal"
                placeholder="Cari barang"
                clearable
                @clear="onClearSearch"
              />
            </n-space>
          </n-space>

          <!-- Product Table -->
          <n-data-table
            :columns="columns"
            :data="products"
            :loading="loading"
            :row-key="(row) => row.id"
            :children-key="'children'"
            :pagination="false"
            :checked-row-keys="selectedIds"
            @update:checked-row-keys="(keys) => (store.selectedIds = new Set(keys))"
            :cascade="false"
            :expanded-row-keys="expandedRowKeys"
            @update:expanded-row-keys="(keys) => (expandedRowKeys = keys)"
          />

          <!-- Pagination -->
          <n-space justify="space-between" align="center" class="w-full">
            <span class="text-sm text-gray-600"
              >Menampilkan {{ products.length }} dari {{ total }} produk</span
            >
            <n-pagination
              v-model:page="pageLocal"
              :page-count="pageCount"
              :page-size="perPageLocal"
              size="small"
            />
          </n-space>
        </n-space>
      </n-card>
    </n-space>
  </n-card>
</template>

<script setup>
import { ref, computed, h, watch, onMounted } from 'vue'
import { NButton, NSwitch, NTag, useMessage, NFlex, NSpace, NText } from 'naive-ui'
import { formatCurrency, formatDate } from '@/utils'
import debounce from 'lodash-es/debounce'
import { useProductStore } from '@/stores/products'
import router from '@/router'

const store = useProductStore()
const message = useMessage()

const searchLocal = ref(store.search)
const perPageLocal = ref(store.perPage)
const pageLocal = ref(store.page)
const activeFilter = ref(store.activeFilter)
const statusLocal = ref('all')
const expandedRowKeys = ref([])

const perPageOptions = [
  { label: '5', value: 5 },
  { label: '10', value: 10 },
  { label: '25', value: 25 },
]

function toggleExpand(rowId) {
  const index = expandedRowKeys.value.indexOf(rowId)
  if (index > -1) {
    expandedRowKeys.value.splice(index, 1)
  } else {
    expandedRowKeys.value.push(rowId)
  }
}

const loading = computed(() => store.loading)
const products = computed(() => {
  const items = Array.isArray(store.items.data) ? store.items.data : []
  return items.map((item) => ({
    ...item,
    children:
      item.variant_item?.map((v) => ({
        id: `variant-${v.id}`,
        name: v.name,
        parentName: item.name,
        price: v.price,
        category: item.category,
        updated_at: v.updated_at,
        is_active: v.is_active,
        sku: v.sku,
        barcode: v.barcode,
        image: v.image,
        isVariant: true,
        class: 'is-variant',
      })) || [],
  }))
})
const total = computed(() => store.items.total || 0)
const lastPage = computed(() => store.items.last_page || 1)

const selectedIds = computed(() => Array.from(store.selectedIds))
const selectedCount = computed(() => store.selectedIds.size)
const columns = [
  {
    type: 'selection',
    disabled: (row) => row.isVariant,
  },
  {
    title: 'Gambar',
    key: 'image',
    width: 80,
    render(row) {
      const imageUrl = row.image ?? 'https://placehold.co/50x50?text=No+Image'
      return h('img', {
        src: imageUrl,
        alt: row.name,
        class: 'w-12 h-12 object-cover rounded',
        onerror: (e) => {
          e.target.src = 'https://placehold.co/50x50?text=No+Image'
        },
      })
    },
  },
  {
    title: 'Nama Barang',
    key: 'name',
    render(row) {
      const tags = []

      if (!row.isVariant) {
        // parent product
        if (row.variant_item?.length) {
          tags.push(
            h(
              NTag,
              {
                size: 'small',
                type: 'info',
                style: 'cursor: pointer;',
                onClick: (e) => {
                  e.stopPropagation()
                  toggleExpand(row.id)
                },
              },
              { default: () => `${row.variant_item.length} Varian` },
            ),
          )
        }
        if (row.as_addon === 1) {
          tags.push(h(NTag, { size: 'small', type: 'success' }, { default: () => 'Add On' }))
        }

        return h(
          NSpace,
          { align: 'center' },
          {
            default: () => [h(NText, { strong: true }, { default: () => row.name }), ...tags],
          },
        )
      } else {
        // variant row
        return h(
          NSpace,
          { vertical: true, size: 'small', style: 'padding-left: 32px;' },
          {
            default: () => [
              h(NText, { depth: 2 }, { default: () => `${row.parentName}` }),
              h(
                NText,
                { depth: 3, style: 'font-size: 12px;' },
                {
                  default: () => `SKU: ${row.sku} | ${row.name}`,
                },
              ),
            ],
          },
        )
      }
    },
  },
  {
    title: 'Harga',
    key: 'price',
    render(row) {
      return h('span', { class: row.isVariant ? 'text-gray-600' : '' }, formatCurrency(row.price))
    },
  },
  {
    title: 'Kategori',
    key: 'category',
    render(row) {
      return h('span', { class: row.isVariant ? 'text-gray-600' : '' }, row.category?.name || '-')
    },
  },
  {
    title: 'Tanggal Diperbaharui',
    key: 'updated_at',
    render(row) {
      return h('span', { class: row.isVariant ? 'text-gray-600' : '' }, formatDate(row.updated_at))
    },
  },
  {
    title: 'Tindakan',
    key: 'actions',
    render(row) {
      // no switch for variants
      if (row.isVariant) return null

      return h(NSwitch, {
        size: 'small',
        value: row.is_active === 1,
        'onUpdate:value': (val) => toggleActive(row, val),
      })
    },
  },
]

const pageCount = computed(() => lastPage.value)

const debouncedFetch = debounce(() => {
  store.search = searchLocal.value
  store.perPage = perPageLocal.value
  store.page = 1
  store.fetchProducts()
}, 400)

watch(searchLocal, () => debouncedFetch())
watch(perPageLocal, (newPerPage) => {
  store.perPage = newPerPage
  store.page = 1
  pageLocal.value = 1
  store.fetchProducts()
})

watch(pageLocal, (newPage) => {
  if (newPage !== store.page) {
    pageLocal.value = newPage
    store.page = newPage
    store.fetchProducts()
  }
})

watch(activeFilter, (v) => {
  store.activeFilter = v
  store.page = 1
  pageLocal.value = 1
  store.fetchProducts()
})

function onStatusChange(val) {
  if (val === 'all') {
    activeFilter.value = ''
  } else if (val === 'active') {
    activeFilter.value = 1
  } else if (val === 'inactive') {
    activeFilter.value = 0
  }
}

function onClearSearch() {
  searchLocal.value = ''
}

async function toggleActive(product, val) {
  const prev = product.active
  const status = val ? 'ON' : 'OFF'
  try {
    await store.updateStatus(product.id, status)
    message.success(`Produk berhasil ${val ? 'diaktifkan' : 'dinonaktifkan'}`)
    await store.fetchProducts()
  } catch (e) {
    product.active = prev
    console.error(e)
    message.error('Gagal memperbarui status produk')
  }
}

async function bulkUpdate(status) {
  if (selectedCount.value === 0) return

  const ids = []
  store.selectedIds.forEach((id) => {
    const product = products.value.find((p) => p.id === id || p.children.some((c) => c.id === id))
    if (product) {
      // include main product
      if (!ids.includes(product.id)) ids.push(product.id)

      // include all its variants if any
      if (Array.isArray(product.children)) {
        product.children.forEach((v) => {
          if (!ids.includes(v.id)) ids.push(v.id)
        })
      }
    }
  })

  try {
    await store.bulkUpdateStatus(status)
    message.success(`Produk berhasil ${status}`)
    await store.fetchProducts()
  } catch (e) {
    message.error('Gagal melakukan pembaruan massal')
    console.error(e)
  }
}

function handleAddProduct() {
  message.info('Navigate to add product page')
  router.push({ name: 'AddProduct' })
}

onMounted(async () => {
  searchLocal.value = store.search
  perPageLocal.value = store.perPage
  pageLocal.value = store.page
  activeFilter.value = store.activeFilter
  if (!store.items.data || store.items.data.length === 0) await store.fetchProducts()
})
</script>

<style scoped>
.n-data-table .n-data-table-tr.is-variant {
  background-color: #f9f9f9;
}

.custom-radio-group {
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  padding: 2px;
  background: #e9ebe8;
}

.custom-radio-group :deep(.n-radio-button) {
  border: none;
  background: transparent;
}

.custom-radio-group :deep(.n-radio-button__state-border) {
  border: none;
}

.custom-radio-group :deep(.n-radio-button--checked) {
  background: #ffffff;
  color: #0b557f;
  border-radius: 3px;
}

.custom-radio-group :deep(.n-radio-button--checked .n-radio-button__label) {
  color: #0b557f;
}

.custom-radio-group :deep(.n-radio-button__label) {
  padding: 6px 16px;
}

.n-radio-group :deep(.n-radio-group__splitor) {
  display: none;
}

.n-radio-group .n-radio-button:not(.n-radio-button--disabled):hover:not(.n-radio-button--checked) {
  color: #0b557f;
}
</style>
