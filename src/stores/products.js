import { defineStore } from 'pinia'
import { client } from '@/services/api'

export const useProductStore = defineStore('products', {
  state: () => ({
    items: [],
    total: 0,
    loading: false,
    page: 1,
    perPage: 10,
    search: '',
    activeFilter: '',
    selectedIds: new Set(),
  }),
  actions: {
    async fetchProducts() {
      this.loading = true
      try {
        const formData = new FormData()
        formData.append('search', this.search)
        formData.append('page', this.page)
        formData.append('page_count', this.perPage)
        formData.append('active', this.activeFilter)

        const res = await client.post('v2/management/product/item/list', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        })
        this.items = res.data.data ?? []
        this.total = res.data.total ?? 0
      } finally {
        this.loading = false
      }
    },
    toggleSelect(id) {
      if (this.selectedIds.has(id)) this.selectedIds.delete(id)
      else this.selectedIds.add(id)
    },
    clearSelection() {
      this.selectedIds.clear()
    },
    async bulkUpdateStatus(status) {
      const formData = new FormData()
      formData.append('id_barang', Array.from(this.selectedIds))
      formData.append('status', status)
      await client.post('v2/management/product/item/changeitemstatus', formData)
      this.clearSelection()
      await this.fetchProducts()
    },
    async storeData(payload, gambar) {
      console.log(gambar.file)
      const formData = new FormData()
      const newData = JSON.stringify(payload)
      formData.append('data_barang', newData)
      if (gambar instanceof File) {
        formData.append('gambar', gambar, gambar.name)
      } else {
        console.warn('gambar is not a File', gambar)
      }

      await client.post('v2/management/product/item/add', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
    },
    async updateStatus(id, status) {
      const formData = new FormData()
      formData.append('id_barang', id)
      formData.append('status', status)
      await client.post('v2/management/product/item/changeitemstatus', formData)
    },
    async getDetail(id) {
      const formData = new FormData()
      formData.append('id_barang', id)
      const res = await client.post('v2/management/product/item/detail/', formData)
      return res.data.data
    },
    async updateData(payload, gambar) {
      const formData = new FormData()
      const newData = JSON.stringify(payload)
      formData.append('data_barang', newData)
      if (gambar instanceof File) {
        formData.append('gambar', gambar, gambar.name)
      } else {
        console.warn('gambar is not a File', gambar)
      }
      await client.post('v2/management/product/item/edit', formData)
    },
  },
})
