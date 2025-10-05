import { client } from '@/services/api'
import { defineStore } from 'pinia'

export const useCategoryStore = defineStore('categories', {
  state: () => ({
    categories: [],
    loading: false,
  }),
  actions: {
    async fetchCategories() {
      this.loading = true
      try {
        const res = await client.post('v1/management/product/item/category')
        this.categories = Array.isArray(res.data) ? res.data : res.data.data || []
      } catch (error) {
        console.error(error)
      } finally {
        this.loading = false
      }
    },
  },
})
